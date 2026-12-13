const fs = require('fs');
const { parse } = require('csv-parse/sync');

// Rebuilds the assignment data from assignments.csv (an /elf-dump file or the spreadsheet export)
// and writes it to notes/assignments2.json for review before it replaces assignments.json.
// Columns are read by position because the two sources name their headers differently.
// A real CSV parser is required: wishlists can contain commas, quotes and line breaks.
const records = parse(fs.readFileSync('assignments.csv', 'utf8'), {
    bom: true,
    from_line: 2,
    relax_column_count: true,
    skip_empty_lines: true,
});
console.log(`Received: ${records.length} records`);

const buyers = {};
records.forEach((values, index) => {
    const field = i => (values[i] || '').trim();
    const recipient = field(0);
    if (!/^[0-9]+$/.test(recipient)) {
        console.log(`Skipping record ${index + 1}: recipient '${recipient}' is not a Discord ID`);
        return;
    }
    if (recipient in buyers) {
        console.log(`Duplicate recipient ${recipient}, keeping the later record`);
    }
    buyers[recipient] = {
        'buyer': field(1),
        'hunterId': field(2),
        'helper': field(3),
        'helperId': field(4),
        'helperDiscordId': field(5),
        'stalked': field(6).toLowerCase() === 'true',
        'can_see_santa': field(7).toLowerCase() === 'true',
        'wishlist': values[8] || '',
    };
});

fs.mkdirSync('notes', { recursive: true });
fs.writeFile('notes/assignments2.json', JSON.stringify(buyers, null, 1), (err) => {
    if (err) {
        console.log(err);
    } else {
        console.log(`wrote ${Object.keys(buyers).length} records to notes/assignments2.json`);
    }
});
