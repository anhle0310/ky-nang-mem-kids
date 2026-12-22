require "socket"
require "uri"

ROOT = File.expand_path(__dir__)
MIME = {
  ".html" => "text/html; charset=utf-8",
  ".css"  => "text/css; charset=utf-8",
  ".js"   => "application/javascript; charset=utf-8",
  ".json" => "application/json; charset=utf-8",
  ".png"  => "image/png",
  ".jpg"  => "image/jpeg",
  ".jpeg" => "image/jpeg",
  ".svg"  => "image/svg+xml"
}.freeze

server = TCPServer.new("127.0.0.1", 8765)
puts "Serving #{ROOT} on http://localhost:8765"
$stdout.flush

loop do
  client = server.accept
  begin
    req_line = client.gets
    next unless req_line
    while (line = client.gets) && line != "\r\n"; end

    path = URI.decode_www_form_component(req_line.split[1].to_s.split("?").first)
    path = "/index.html" if path == "/" || path.empty?
    rel = path.sub(%r{\A/+}, "")
    full = File.expand_path(rel, ROOT)

    if full.start_with?(ROOT) && File.file?(full)
      body = File.binread(full)
      ext = File.extname(full).downcase
      ct = MIME[ext] || "application/octet-stream"
      client.write("HTTP/1.1 200 OK\r\nContent-Type: #{ct}\r\nContent-Length: #{body.bytesize}\r\nConnection: close\r\n\r\n")
      client.write(body)
    else
      msg = "Not Found"
      client.write("HTTP/1.1 404 Not Found\r\nContent-Length: #{msg.bytesize}\r\nConnection: close\r\n\r\n#{msg}")
    end
  rescue => e
    # ignore transient client disconnect
  ensure
    client.close rescue nil
  end
end
