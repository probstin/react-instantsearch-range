import Client from "@searchkit/instantsearch-client";
import { Hits, InstantSearch, SearchBox } from "react-instantsearch";
import Searchkit from "searchkit";
import { InstallDateRangeFilter } from "./InstallDateRangeFilter";

const sk = new Searchkit({
    connection: {
        host: "http://localhost:9200"
    },
    search_settings: {
        search_attributes: ["name"],
        result_attributes: ["id", "name", "install_date"],
        filter_attributes: [
            { attribute: "install_date", field: 'install_date', type: "date" },
        ],
    },
})

const searchClient = Client(sk);

function App() {
    return (
        <InstantSearch indexName="search-bike-stations" searchClient={searchClient}>
            <SearchBox />
            <InstallDateRangeFilter attribute="install_date" />
            <Hits hitComponent={({ hit }) => <><div>{hit.name}</div><div>{hit.install_date}</div></>} />
        </InstantSearch>
    )
}

export default App