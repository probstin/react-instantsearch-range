import { Client } from '@elastic/elasticsearch';
import fs from "node:fs";
import path from "node:path";

const __dirname = new URL(".", import.meta.url).pathname;

const data = JSON.parse(
    fs.readFileSync(path.join(__dirname, "stations.json"), "utf8")
);

const mappings = JSON.parse(
    fs.readFileSync(path.join(__dirname, "mapping.json"), "utf8")
);

const client = new Client({
    node: 'http://localhost:9200'
})

async function run() {
    const index = "search-bike-stations";

    const exists = await client.indices.exists({ index });
    if (exists) {
        await client.indices.delete({ index });
    }

    await client.indices.create({
        index,
        mappings,
    });

    const bulkRequest = data.flatMap((item) => {
        const { id, ...rest } = item;
        return [
            { index: { _index: index, _id: id } },
            rest,
        ];
    });

    await client.bulk({
        body: bulkRequest,
        refresh: true,
    });

    console.log(`Indexed ${data.length} stations`);
}

run().catch(console.log)