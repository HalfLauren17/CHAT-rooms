import { useState, useEffect } from "react";

function calculateLimit() {
    const width = window.innerWidth;

    if (width <= 640) {
        return 6;
    } else if (width <= 1024) {
        return 8;
    } else {
        return 12;
    }
}

export function useResponsiveLimit() {
	const [limit, setLimit] = useState(() => calculateLimit());

	let timeoutId: number;
	function handleResize() {
		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			setLimit(calculateLimit());
		}, 200);
	}

	useEffect(() => {
		setLimit(calculateLimit());

		window.addEventListener("resize", handleResize);

		return () => {
			window.removeEventListener("resize", handleResize);
			clearTimeout(timeoutId);
		};
	}, []);

    return limit;
}
