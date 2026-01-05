import { Stack, TextField } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Dayjs } from "dayjs";
import * as React from "react";
import { Configure } from "react-instantsearch";

type Props = {
    /** OpenSearch field name */
    attribute?: string; // default: "install_date"
    /** Optional: add to existing filters (AND) */
    baseFilters?: string;
};

function toYyyyMmDd(value: Dayjs | null) {
    return value ? value.format("YYYY-MM-DD") : null;
}

function buildDateRangeFilter(attribute: string, from: Dayjs | null, to: Dayjs | null) {
    const fromStr = toYyyyMmDd(from);
    const toStr = toYyyyMmDd(to);

    if (!fromStr && !toStr) return ""; // no filter

    const left = fromStr ?? "*";
    const right = toStr ?? "*";
    return `${attribute}:[${left} TO ${right}]`;
}

export function InstallDateRangeFilter({
    attribute = "install_date",
    baseFilters = "",
}: Props) {
    const [from, setFrom] = React.useState<Dayjs | null>(null);
    const [to, setTo] = React.useState<Dayjs | null>(null);

    // Optional nicety: ensure from <= to (swap if user picks reversed)
    React.useEffect(() => {
        if (from && to && from.isAfter(to, "day")) {
            // swap
            setFrom(to);
            setTo(from);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [from, to]);

    const rangeFilter = React.useMemo(
        () => buildDateRangeFilter(attribute, from, to),
        [attribute, from, to]
    );

    // Combine with any other existing filters using AND
    const combinedFilters = React.useMemo(() => {
        if (baseFilters && rangeFilter) {
            return `(${baseFilters}) AND (${rangeFilter})`;
        }
        return baseFilters || rangeFilter;
    }, [baseFilters, rangeFilter]);

    return (
        <>
            {/* Applies the filter to the search */}
            {combinedFilters ? <Configure filters={combinedFilters} /> : null}

            <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <DatePicker
                        label="Installed from"
                        value={from}
                        onChange={setFrom}
                        slotProps={{
                            textField: {
                                fullWidth: true,
                                size: "small",
                            } as Partial<React.ComponentProps<typeof TextField>>,
                        }}
                    />

                    <DatePicker
                        label="Installed to"
                        value={to}
                        onChange={setTo}
                        slotProps={{
                            textField: {
                                fullWidth: true,
                                size: "small",
                            } as Partial<React.ComponentProps<typeof TextField>>,
                        }}
                    />
                </Stack>
            </LocalizationProvider>
        </>
    );
}
