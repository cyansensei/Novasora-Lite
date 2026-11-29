/** Tanggal hari ini, kemarin, dan kunci minggu. */
function today() {
  return new Date().toLocaleDateString('en-CA');
}
function ago() {
  var d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString('en-CA');
}
function weekKey() {
  var d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toLocaleDateString('en-CA');
}

export { ago, today, weekKey };
