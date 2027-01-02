// Settings sends a name, never an address, so these are the only pages it can open.
const links = new Map([
  ['rate', 'https://apps.microsoft.com/detail/9NCVJBVW5DXL'],
  ['report', 'https://github.com/Web1000/Translate/issues']
]);
async function openLink(name, openExternal) {
  const url = links.get(name);
  if (!url) throw new Error('Unsupported request.');
  try { await openExternal(url); }
  catch { throw new Error('Could not open your browser. Check that Windows has a default browser set, then try again.'); }
}
module.exports = { openLink };
