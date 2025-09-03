export default {
  extractedIds: [],
  idSet: new Set(),

  extractFirstColumn() {
    try {
      const base64Data = UploadWidget1.files?.[0]?.data;
      if (!base64Data) throw new Error("No file uploaded or invalid format.");

      // Decode base64 -> raw CSV text
      const decoded = atob(base64Data.split(",")[1] || base64Data);

      // Split lines safely for Win/Mac/Linux files
      const lines = decoded.trim().split(/\r?\n/);

      // Extract ONLY the first cell of each row, skipping header
      // Handles a quoted first cell like: "ABC,123",rest,of,row
      const ids = lines.slice(1).map(line => {
        let cell = "";
        let i = 0, inQuotes = false;

        while (i < line.length) {
          const ch = line[i];
          if (ch === '"') {
            // toggle quotes or escape ""
            if (inQuotes && line[i+1] === '"') { cell += '"'; i += 2; continue; }
            inQuotes = !inQuotes; i++; continue;
          }
          if (!inQuotes && ch === ",") break; // first delimiter ends the first cell
          cell += ch; i++;
        }

        return String(cell).trim();
      }).filter(Boolean);

      // Normalize + store fast lookup
      this.extractedIds = ids.map(x => String(x).trim());
      this.idSet = new Set(this.extractedIds);

      return this.extractedIds;
    } catch (err) {
      console.error("Error extracting first column:", err);
      this.extractedIds = [];
      this.idSet = new Set();
      return [];
    }
  },

  // Decorates an array of tests with is_applicable true/false
  markApplicableTests(tests) {
    try {
      const has = (v) => this.idSet.has(String(v).trim());
      if (!this.idSet.size) throw new Error("No extracted Vanta IDs to compare.");
      return (tests || []).map(t => ({ ...t, is_applicable: has(t.vanta_id) }));
    } catch (err) {
      console.error("Error marking tests:", err);
      return tests;
    }
  }
};
