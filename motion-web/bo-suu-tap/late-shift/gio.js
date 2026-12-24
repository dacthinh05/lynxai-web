/* Giờ mở cửa mẫu, tính theo giờ San Jose chứ không theo giờ máy người xem. Phút trong ngày. */
export const OPEN = 12 * 60, WALK_IN = 21 * 60 + 45, CLOSE = 23 * 60, DAY_OFF = 'Mon';
function sanJose(now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  return { day: p.weekday, m: p.hour * 60 + +p.minute };
}
export function hours(now = new Date()) {
  const { day, m } = sanJose(now), off = day == DAY_OFF;
  if (!off && m >= OPEN && m < WALK_IN) return [true, 'Open now. Walk-ins until 9:45 PM'];
  if (!off && m >= WALK_IN && m < CLOSE) return [true, 'Open till 11 PM. Text us first'];
  if (!off && m < OPEN) return [false, 'Opens today at noon'];
  return [false, day == 'Sun' || off ? 'Closed Mondays. Back Tuesday at noon' : 'Closed now. Back tomorrow at noon'];
}
/* Ngày ghi trong tin nhắn: hôm nay nghỉ, hoặc giờ khách chọn đã trôi qua, thì hẹn sang ngày mở kế tiếp. */
export function visitDay(at, now = new Date()) {
  const { day, m } = sanJose(now);
  if (day != DAY_OFF && at > m) return at < 17 * 60 ? 'today' : 'tonight';
  return day == 'Sun' || day == DAY_OFF ? 'Tuesday' : 'tomorrow';
}
