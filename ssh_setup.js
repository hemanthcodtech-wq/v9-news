const { spawn } = require('child_process');

const host = '72.60.223.168';
const user = 'root';
const password = 'Balagamtv@50';
const publicKey = `ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQCwZIMq1RP5QxABREH7ZhrOSFa1VRTjto3PvbOzxtM+b2xg4LblQcPvIXEeC0Dpa6FnUaf5klcy0mXwzlMY0B/Mqs9Qy/ycJfqfCe3TbOFfn4hPqvg2XTvZ0mTjO/KEIi6To1H2mzFXNwPRP7NUquyqZjiRwKG9jTIUz8TLXCX6LYm4fS4+zpqe/sz3D1/4pwpq0gs/2avtFdzs1TfbihZMwqQ45p8vKB4z/B/3sK6V+mzMmeqMeVcRLVuNrJKYia5VuN+aDqxolnNBvhTfvWffataV/YS3jtOuG/8lR/9759gAoGsMVXK4LgL1JBwotaM1553JA6hxpMnbmfv2u0SQLbBB9a/IoNg+jctXgoQ0n8EZI45vzsCo6DtPepElA3rxlDFXCUQVCR9Xu8yHZ8aXbJHbnLIXxJ3eVnkWtfW/i1448PresNho4Uc5dpTDPNZZjZ+vYiyNulIyQI2ThfDeA2NqL4R+D/Fmp8ksAeQAZrE2+QXUhBRHmtTosW+uF1qnqeYkx3k3389ZL2WOval6u4WSQWzuqYkBDPoadgmfEx34lj/caQ4IrsIIwDJRaBWSIfwge9Uk4qYjOddhD/dMx+bYkez/100bhDY3xs8YQmAqEEWuIO3AmfhXx+BWLbx4CXzlYSC0WNyBzzXQZWz7q3jHbMClZI4B5hLgGzSy4w== mdmuz@Muzammil_lappy`;

const cmd = `mkdir -p ~/.ssh && echo "${publicKey}" >> ~/.ssh/authorized_keys && chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys`;

console.log(`Connecting to ${user}@${host}...`);

const ssh = spawn('ssh', ['-o', 'StrictHostKeyChecking=no', `${user}@${host}`, cmd], {
    shell: true,
    stdio: ['pipe', 'pipe', 'pipe']
});

ssh.stdout.on('data', (data) => {
    console.log(`stdout: ${data}`);
});

ssh.stderr.on('data', (data) => {
    const output = data.toString();
    console.log(`stderr: ${output}`);
    if (output.toLowerCase().includes('password:')) {
        console.log('Sending password...');
        ssh.stdin.write(`${password}\n`);
    }
});

ssh.on('close', (code) => {
    console.log(`SSH process exited with code ${code}`);
    if (code === 0) {
        console.log('SSH key successfully added!');
    } else {
        console.log('Failed to add SSH key.');
    }
});
