export default {
  onParseSuccess(firstColumnArray) {
    // normalize to strings & trim
    const ids = firstColumnArray
      .filter(x => x != null && x !== "")
      .map(x => String(x).trim());

    // fast lookup map: { "ID123": true, ... }
    const idMap = ids.reduce((acc, id) => { acc[id] = true; return acc; }, {});

    storeValue("parsedIdsArray", ids);
    storeValue("parsedIdMap", idMap);
  }
}