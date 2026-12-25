import { render, unmountComponentAtNode } from "react-dom";
import Select from "./select";

const items = ["все", "обычные", "гиковские"];
const keys = { enter: 13, escape: 27, up: 38, down: 40 };

describe("Select keyboard", () => {
	let root: HTMLElement;
	let onChange: jest.Mock;

	const rendered = () => new Promise(resolve => setTimeout(resolve, 0));
	const press = async (keyCode: number) => {
		const event = new KeyboardEvent("keydown", {
			keyCode,
			bubbles: true,
			cancelable: true,
		} as KeyboardEventInit);
		root.querySelector(".select")!.dispatchEvent(event);
		await rendered();
		return event;
	};
	const highlighted = () =>
		root.querySelector(".select__item--selected")!.textContent;
	const expanded = () => root.querySelector(".select__items") !== null;

	beforeEach(async () => {
		root = document.createElement("div");
		document.body.appendChild(root);
		onChange = jest.fn();
		render(<Select items={items} value="все" onChange={onChange} />, root);
		root.querySelector<HTMLElement>(".select")!.focus();
		await rendered();
	});

	afterEach(() => {
		unmountComponentAtNode(root);
		document.body.removeChild(root);
	});

	test("arrow down moves the highlight and wraps to the first item", async () => {
		expect(highlighted()).toBe("все");
		const event = await press(keys.down);
		expect(event.defaultPrevented).toBe(true);
		expect(highlighted()).toBe("обычные");
		await press(keys.down);
		expect(highlighted()).toBe("гиковские");
		await press(keys.down);
		expect(highlighted()).toBe("все");
	});

	test("arrow up wraps to the last item and moves the highlight back", async () => {
		const event = await press(keys.up);
		expect(event.defaultPrevented).toBe(true);
		expect(highlighted()).toBe("гиковские");
		await press(keys.up);
		expect(highlighted()).toBe("обычные");
	});

	test("enter picks the highlighted item and closes the list", async () => {
		await press(keys.down);
		await press(keys.enter);
		expect(onChange.mock.calls).toEqual([["обычные"]]);
		expect(expanded()).toBe(false);
	});

	test("escape closes the list without a change", async () => {
		await press(keys.down);
		await press(keys.escape);
		expect(onChange).not.toHaveBeenCalled();
		expect(expanded()).toBe(false);
	});
});
