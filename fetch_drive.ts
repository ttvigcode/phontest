import * as https from 'https';

const urls = [
"https://drive.google.com/file/d/1bwO76bWUlZtoCBa22o_hyMtso3Tifwfm/view?usp=drive_link",
"https://drive.google.com/file/d/1i1OwLj7e_qZdcugQY6mQ-RRCr1MCbOvQ/view?usp=drive_link",
"https://drive.google.com/file/d/1IZgR8DhAn9gJPqBVYWjTBaPEA32N0kzt/view?usp=drive_link",
"https://drive.google.com/file/d/1zk5sVJRZK5IYKsjabZTTjKJdSzuF1sDI/view?usp=drive_link",
"https://drive.google.com/file/d/17IiMrtF0o5iwrQFcrv9WffZsxyaK1HN9/view?usp=drive_link",
"https://drive.google.com/file/d/1EABQZGf6FIEvnfC5v6kUSu7P8l6eJXA9/view?usp=drive_link",
"https://drive.google.com/file/d/1y4XZtE_aB52Upowy1lR6AOfCv2Am3hZa/view?usp=drive_link",
"https://drive.google.com/file/d/1FKu5ECAaJFp-DQR27rqFGvFq0E9XFA5z/view?usp=drive_link",
"https://drive.google.com/file/d/1oY4TLtmzczR8s_8gYO3_gIpjFLOCSnN_/view?usp=drive_link",
"https://drive.google.com/file/d/1FH3kExKgG1dU0GtAd5VSaFJVd4QNU_cU/view?usp=drive_link",
"https://drive.google.com/file/d/1uXwhhXkkTNF7hB84EazteGTSghFHZ_To/view?usp=drive_link",
"https://drive.google.com/file/d/1EDs9gFtYiTYi1YOcSnKEP_MMlncbXC_K/view?usp=drive_link",
"https://drive.google.com/file/d/1-iY9eXudkh8P0j3Vnl8ARBCwjnUzKKmE/view?usp=drive_link",
"https://drive.google.com/file/d/1GwmBMoAB0zpNIhTxgyx0AW4OqDRh0jjB/view?usp=drive_link",
"https://drive.google.com/file/d/1ohD0i41ohUc2IYWj583jmswp0YhAxZnD/view?usp=drive_link",
"https://drive.google.com/file/d/1A48LKKircisqoyhGkMpQcpYkYcYVBH77/view?usp=drive_link",
"https://drive.google.com/file/d/1T0QDx4dGfeniZ1qvo0vDDSYw7edFoR18/view?usp=drive_link",
"https://drive.google.com/file/d/1ruT4VOZdQhJi_sADthL1qWuzuqnzO8ma/view?usp=drive_link",
"https://drive.google.com/file/d/1aCGr2fTMP78FMh4kFhv9lxcF5iwxMg9Q/view?usp=drive_link",
"https://drive.google.com/file/d/15SUSzI0gP7l7hRgJUz5Jp3-uTwRqGKPz/view?usp=drive_link",
"https://drive.google.com/file/d/1HqWJJxlUcbVqw3iIJAlZvMfdLrJLE0l8/view?usp=drive_link",
"https://drive.google.com/file/d/1H6RRQTUzw6tp8SKwRiT2JjIM08S2C1bs/view?usp=drive_link",
"https://drive.google.com/file/d/1dTeI43U_nJRL-okHC8XxPvMhcm1CDMgh/view?usp=drive_link",
"https://drive.google.com/file/d/1Ei6Z4Ckhbvf4XMkPS9vexV5uw3a9WCwd/view?usp=drive_link",
"https://drive.google.com/file/d/1kkUIhh02iSy7C-jjeOBRamf4UV_PTj1F/view?usp=drive_link",
"https://drive.google.com/file/d/1nIJm5H66rhajwapBISeXTI7DZJoTESGz/view?usp=drive_link",
"https://drive.google.com/file/d/1GMEaJ_vmOZu4McyqW_Ws0mAJA-LTTMy3/view?usp=drive_link",
"https://drive.google.com/file/d/1ZliP9kiSWH8LAKpOej0EOpVU1470qtZI/view?usp=drive_link",
"https://drive.google.com/file/d/1HCSx8hBPieY3vbK-QHDdsgROE6-euWlY/view?usp=drive_link",
"https://drive.google.com/file/d/1FAmq1YMcVyx7buJS_kJwXq7yEfORtlXb/view?usp=drive_link"
];

async function fetchTitle(url: string) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                const match = data.match(/<title>(.*?)<\/title>/);
                if (match) {
                    resolve(match[1].replace(' - Google Drive', ''));
                } else {
                    resolve("UNKNOWN");
                }
            });
        }).on('error', reject);
    });
}

async function run() {
    for (let url of urls) {
        const id = url.match(/\/d\/(.*?)\//)?.[1];
        const title = await fetchTitle(url);
        console.log(`${id} | ${title}`);
    }
}
run();
