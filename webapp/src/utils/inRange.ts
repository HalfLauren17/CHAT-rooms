function inRange(val: number | string | null, start: number, end: number) {
	val = Number(val);
	if (typeof val !== "number" || isNaN(val) || val < start || val > end) return start;
	return val;
}

export default inRange;
