#!/usr/bin/perl
# C10.5 (Nov 26, 2026): put the recorded Unit 1 narration into an instructor review build, on Mr. Bennett's computer.
#
#   perl tools/get-narration.pl SITE_DIR RECORDINGS_JSON
#
# Every Unit 1 clip was recorded once in ElevenLabs (Adam / Marto, Multilingual v2). This script DOES NOT generate
# anything and spends no credits: it lists the account's speech history, finds each clip by its narrator voice and its
# exact script text, downloads that audio (a free download) and saves it where the site expects it
# (SITE_DIR/media/narration/...). Then it adds those recordings to SITE_DIR/data/narration.json, marked
# "reviewed": false, so they play only on this computer (localhost), never on a published site.
#
# API key: taken from ELEVENLABS_API_KEY if it is set, otherwise asked for (typed invisibly). It is kept only in memory
# and in a private temporary header file (mode 600) for curl, deleted on exit; it is never written to the kit or the
# repository and never appears on a command line.
# Resumable: clips already downloaded are kept. Only core Perl (JSON::PP) and the system curl are used.
use strict; use warnings; use utf8;
use JSON::PP; use File::Temp qw(tempdir); use File::Path qw(make_path); use File::Basename qw(dirname);

my ($SITE, $PLAN) = @ARGV;
die "usage: perl tools/get-narration.pl SITE_DIR RECORDINGS_JSON\n" unless $SITE && $PLAN && -d $SITE && -f $PLAN;
binmode STDOUT, ':encoding(UTF-8)';
my $J = JSON::PP->new->utf8->canonical->pretty;
sub slurp { my $f = shift; open my $h, '<:raw', $f or die "$f: $!\n"; local $/; my $d = <$h>; close $h; $d }
sub spit { my ($f, $d) = @_; open my $h, '>:raw', "$f.tmp" or die "$f: $!\n"; print $h $d; close $h; rename "$f.tmp", $f or die "$f: $!\n" }
my $plan = $J->decode(slurp($PLAN));
# Tests point this at a local mock server; anything else is refused, so the key only ever goes to ElevenLabs.
my $API = $ENV{SL_NARRATION_API} // 'https://api.elevenlabs.io';
die "SL_NARRATION_API may only be a local test server\n" unless $API eq 'https://api.elevenlabs.io' || $API =~ m{^http://127\.0\.0\.1:\d+$};
my @clips = @{ $plan->{clips} };

sub good_mp3 { my $f = shift; return 0 unless -f $f && -s $f > 800; open my $h, '<:raw', $f or return 0; read $h, my $b, 3; close $h;
  return $b eq 'ID3' || (length($b) >= 2 && ord(substr($b,0,1)) == 0xFF && (ord(substr($b,1,1)) & 0xE0) == 0xE0) }
my @todo = grep { !good_mp3("$SITE/media/narration/" . file_of($_)) } @clips;
sub file_of { my $c = shift; my $f = $c->{file}; $f =~ s{^media/narration/}{}; $f }

if (@todo) {
  printf "%d of %d Unit 1 recordings still to download.\n", scalar @todo, scalar @clips;
  my $key = $ENV{ELEVENLABS_API_KEY};
  unless ($key) {
    print "ElevenLabs API key (it is not shown or saved): ";
    system 'stty', '-echo'; $key = <STDIN>; system 'stty', 'echo'; print "\n";
    defined $key or die "No key.\n"; chomp $key;
  }
  $key =~ s/^\s+|\s+$//g; die "No key.\n" unless $key =~ /^[A-Za-z0-9_\-]{10,200}$/;
  my $tmp = tempdir('slnarr-XXXXXX', TMPDIR => 1, CLEANUP => 1); my $hdr = "$tmp/h";
  { my $old = umask 077; open my $h, '>', $hdr or die "$!\n"; print $h "xi-api-key: $key\n"; close $h; umask $old; }
  undef $key;
  my $get = sub { my ($url, $out) = @_; system('curl', '-sS', '-f', '--max-time', '120', '-H', "\@$hdr", '-o', $out, $url) == 0 };

  # 1. The account's speech history (paged), indexed by voice + exact text; the newest take wins.
  my (%byKey, $after, $pages); my $want = { map { ($_->{voice} . "\0" . $_->{text}) => 1 } @todo };
  print "Reading your ElevenLabs speech history";
  while (1) {
    my $url = "$API/v1/history?page_size=1000" . ($after ? "&start_after_history_item_id=$after" : '');
    $get->($url, "$tmp/page.json") or die "\nCould not read the speech history (check the key and the internet connection).\n";
    my $p = $J->decode(slurp("$tmp/page.json")); $pages++; print '.';
    for my $it (@{ $p->{history} || [] }) {
      my $k = ($it->{voice_id} // '') . "\0" . ($it->{text} // '');
      next unless $want->{$k};
      $byKey{$k} = $it if !$byKey{$k} || ($it->{date_unix} // 0) > ($byKey{$k}{date_unix} // 0);
    }
    last unless $p->{has_more} && $p->{last_history_item_id} && $pages < 200;
    $after = $p->{last_history_item_id};
  }
  print "\n";

  # 2. Download each clip (free; nothing is generated).
  my ($ok, @missing) = (0);
  for my $c (@todo) {
    my $it = $byKey{ $c->{voice} . "\0" . $c->{text} };
    unless ($it) { push @missing, "$c->{id} ($c->{language})"; next; }
    my $dest = "$SITE/media/narration/" . file_of($c); make_path(dirname($dest));
    if ($get->("$API/v1/history/$it->{history_item_id}/audio", "$dest.part") && good_mp3("$dest.part")) {
      rename "$dest.part", $dest; $ok++; print "  downloaded $ok of " . scalar(@todo) . "\n" if $ok % 50 == 0 || $ok == @todo;
    } else { unlink "$dest.part"; push @missing, "$c->{id} ($c->{language})"; }
  }
  if (@missing) {
    spit("$SITE/../narration-missing.txt", join("\n", @missing) . "\n");
    printf "%d recording(s) were not found or did not download; they are listed in narration-missing.txt. The rest work.\n", scalar @missing;
  }
}

# 3. Mark every downloaded recording in the site's manifest (unreviewed: plays only on this computer).
my $nf = "$SITE/data/narration.json"; my $N = $J->decode(slurp($nf)); my ($n, @odd) = (0);
for my $c (@clips) {
  my $f = "$SITE/media/narration/" . file_of($c); next unless good_mp3($f);
  my $sec = (-s $f) / 16000; my $rate = $sec / ($c->{chars} || 1);     # 128 kbit/s = 16 kB per second
  push @odd, sprintf("%s (%s): %.1f s for %d characters", $c->{id}, $c->{language}, $sec, $c->{chars}) if $c->{chars} > 40 && ($rate < 0.035 || $rate > 0.12);
  $N->{items}{ $c->{id} }{ $c->{language} } = { present => JSON::PP::true, reviewed => JSON::PP::false, rev => $c->{rev}, voice => $c->{voice},
    model => $c->{model}, settings => $c->{settings}, chars => $c->{chars}, recorded => $c->{recorded} };   # no credits (private accounting, Nov 28)
  $n++;
}
spit($nf, $J->encode($N));
printf "Narration ready: %d of %d Unit 1 recordings are in the review site.\n", $n, scalar @clips;
print "Unusual length (listen to these first):\n  " . join("\n  ", @odd) . "\n" if @odd;
exit 0;
