#!/usr/bin/perl
# Speaking Lab review build: a tiny web server for this computer only (127.0.0.1), using the Perl that ships with macOS.
# Serves the folder it is given, supports byte ranges (Safari needs them to play audio and video), never lists folders,
# never serves files outside the folder, and stops when its Terminal window closes.  perl serve.pl FOLDER [PORT]
use strict; use warnings; use IO::Socket::INET; use File::Spec; use Cwd qw(abs_path);
my $root = abs_path($ARGV[0] // '.') or die "folder not found\n"; my $port = $ARGV[1] // 8768;
my %type = (html => 'text/html; charset=utf-8', js => 'text/javascript; charset=utf-8', css => 'text/css; charset=utf-8',
  json => 'application/json; charset=utf-8', svg => 'image/svg+xml', webp => 'image/webp', png => 'image/png', jpg => 'image/jpeg',
  jpeg => 'image/jpeg', gif => 'image/gif', ico => 'image/x-icon', mp3 => 'audio/mpeg', mp4 => 'video/mp4', vtt => 'text/vtt; charset=utf-8',
  woff2 => 'font/woff2', woff => 'font/woff', ttf => 'font/ttf', txt => 'text/plain; charset=utf-8', pdf => 'application/pdf', wav => 'audio/wav');
my $srv = IO::Socket::INET->new(LocalAddr => '127.0.0.1', LocalPort => $port, Listen => 20, ReuseAddr => 1, Proto => 'tcp')
  or die "Port $port is busy. Close the other Speaking Lab window (or restart the computer) and try again.\n";
$SIG{CHLD} = 'IGNORE'; $| = 1;
print "Speaking Lab review build: http://localhost:$port/review.html  (close this window to stop)\n";
while (my $c = $srv->accept) {
  my $pid = fork; next if $pid; # parent keeps listening; the child answers this connection
  if (!defined $pid) { close $c; next; }
  close $srv; binmode $c;
  while (1) {
    my $req = <$c>; last unless defined $req; $req =~ s/\r?\n$//;
    my %h; while (my $l = <$c>) { $l =~ s/\r?\n$//; last if $l eq ''; $h{lc $1} = $2 if $l =~ /^([^:]+):\s*(.*)$/; }
    my ($m, $u) = split / /, $req; $m //= ''; $u //= '/';
    if ($m ne 'GET' && $m ne 'HEAD') { reply($c, 405, 'text/plain', 'Method not allowed'); last; }
    $u =~ s/[?#].*//; $u =~ s/%([0-9A-Fa-f]{2})/chr(hex $1)/ge; $u = '/review.html' if $u eq '/';
    my $f = abs_path(File::Spec->catfile($root, $u));
    if (!$f || index($f, "$root/") != 0 || -d $f || !-f $f) { reply($c, 404, 'text/plain', 'Not found'); next; }
    my ($ext) = $f =~ /\.([^.\/]+)$/; my $t = $type{lc($ext // '')} // 'application/octet-stream';
    my $size = -s $f; my ($a, $z, $code) = (0, $size - 1, 200);
    if (($h{range} // '') =~ /^bytes=(\d*)-(\d*)$/) {
      ($a, $z) = ($1 eq '' ? $size - $2 : $1, ($2 eq '' || $1 eq '') ? $size - 1 : $2); $z = $size - 1 if $z >= $size; $code = 206;
      if ($a > $z || $a < 0) { print $c "HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */$size\r\nContent-Length: 0\r\n\r\n"; next; }
    }
    my $len = $z - $a + 1;
    print $c "HTTP/1.1 $code " . ($code == 206 ? 'Partial Content' : 'OK') . "\r\nContent-Type: $t\r\nContent-Length: $len\r\nAccept-Ranges: bytes\r\nCache-Control: no-cache\r\n"
      . ($code == 206 ? "Content-Range: bytes $a-$z/$size\r\n" : '') . "Connection: keep-alive\r\n\r\n";
    if ($m eq 'GET') { open(my $fh, '<:raw', $f) or last; seek($fh, $a, 0); my $left = $len;
      while ($left > 0) { my $n = read($fh, my $buf, $left > 65536 ? 65536 : $left); last unless $n; print $c $buf or last; $left -= $n; } close $fh; }
    last if lc($h{connection} // '') eq 'close';
  }
  close $c; exit 0;
}
sub reply { my ($c, $code, $t, $body) = @_; print $c "HTTP/1.1 $code X\r\nContent-Type: $t\r\nContent-Length: " . length($body) . "\r\n\r\n$body"; }
