```json
{
    "query": {
        "bool": {
            "filter": [
                {
                    "query_string": {
                        "query": "install_date:[2010-01-01 TO 2010-07-08]"
                    }
                }
            ],
            "must": {
                "match_all": {}
            }
        }
    },
    "size": 20,
    "from": 0,
    "_source": {
        "includes": [
            "id",
            "name",
            "install_date"
        ]
    }
}
```

### What's happening?

Searchkit is currently expressing the filter as a query_string query inside bool.filter

### So the mental model becomes

It’s a date range filter implemented via query_string, running in filter context (no scoring), and OpenSearch will interpret that bracket syntax as a range on the install_date field.

### Is that still an “actual range search”?

Yes in effect (it returns docs whose install_date falls in the range), but implementation-wise it’s not the explicit DSL:

```json
{ "range": { "install_date": { "gte": "...", "lte": "..." } } }
```

It’s the Lucene query parser doing it through:

```json
{ "query_string": { "query": "install_date:[A TO B]" } }
```

Because it sits under `bool.filter`, it behaves like a filter: no score impact, cache-friendly.

### Why would Searchkit do query_string here?

Searchkit supports a compact filter-expression language (like field:[A TO B]). One straightforward way to apply those expressions to OpenSearch is via query_string (or simple_query_string). That’s likely what you’re seeing.

This is a common approach because it:

- avoids writing custom translation logic for every filter form,
- works across keyword, numeric, date ranges (when mapped correctly).

### Does query_string range on a date field work correctly?

Generally yes, as long as:

- `install_date` is mapped as a date
- the values are in a format OpenSearch can parse (your YYYY-MM-DD is good)

OpenSearch will parse that into an internal range query over the field. Functionally it’s the same result set you’d get from explicit range.
