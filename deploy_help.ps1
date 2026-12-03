$password = "Balagamtv@50"
$ip = "72.60.223.168"
$user = "root"

# We use a trick to send password to ssh
$command = "mkdir -p /root/balagamtv-server && tar -xzf /root/server.tar.gz -C /root/balagamtv-server"

# This is just a helper script for the user if they want to run it manually
Write-Host "Please run the following command to upload the server files:"
Write-Host "scp server.tar.gz root@$ip:/root/"
Write-Host "And then run this to extract and setup:"
Write-Host "ssh root@$ip '$command'"
