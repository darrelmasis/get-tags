import { describe, it, expect } from "vitest";
import {
  chunkIntoPages,
  flattenPages,
  countFilled,
  absToPos,
  setCard,
  addToFirstEmpty,
  importIntoPages,
  addPage,
  removeLastPage,
  clearPages,
} from "./pages.js";

describe("chunkIntoPages", () => {
  it("returns a single empty page when input is empty", () => {
    expect(chunkIntoPages([])).toEqual([[]]);
  });

  it("splits names into pages of 15", () => {
    const flat = Array.from({ length: 40 }, (_, i) => `N${i}`);
    const pages = chunkIntoPages(flat);
    expect(pages).toHaveLength(3);
    expect(pages[0]).toHaveLength(15);
    expect(pages[2]).toHaveLength(10);
  });

  it("ignores blank entries", () => {
    const pages = chunkIntoPages(["A", "", "  ", "B"]);
    expect(pages).toEqual([["A", "B"]]);
  });
});

describe("absToPos", () => {
  it("maps absolute index to page/card", () => {
    expect(absToPos(0)).toEqual({ page: 0, card: 0 });
    expect(absToPos(14)).toEqual({ page: 0, card: 14 });
    expect(absToPos(15)).toEqual({ page: 1, card: 0 });
    expect(absToPos(34)).toEqual({ page: 2, card: 4 });
  });
});

describe("setCard", () => {
  it("sets a name at an absolute index without shifting others", () => {
    const pages = setCard([[]], 4, "luis");
    expect(pages[0][4]).toBe("LUIS");
    expect(pages[0][0]).toBe("");
    expect(countFilled(pages)).toBe(1);
  });

  it("clears a card when value is empty", () => {
    let pages = setCard([[]], 4, "luis");
    pages = setCard(pages, 4, "   ");
    expect(pages[0][4]).toBe("");
    expect(countFilled(pages)).toBe(0);
  });

  it("creates intermediate pages when needed", () => {
    const pages = setCard([[]], 16, "x");
    expect(pages).toHaveLength(2);
    expect(pages[1][1]).toBe("X");
  });
});

describe("removeName safety", () => {
  it("clearing a middle card keeps surrounding positions", () => {
    let pages = setCard([[]], 0, "a");
    pages = setCard(pages, 2, "c");
    pages = setCard(pages, 1, ""); // remove middle
    expect(pages[0][0]).toBe("A");
    expect(pages[0][2]).toBe("C");
    expect(countFilled(pages)).toBe(2);
  });
});

describe("addToFirstEmpty", () => {
  it("fills the earliest empty slot without moving existing names", () => {
    let pages = setCard([[]], 7, "luis"); // typed directly in center card
    pages = addToFirstEmpty(pages, "maria");
    expect(pages[0][7]).toBe("LUIS"); // stays in place
    expect(pages[0][0]).toBe("MARIA"); // fills first empty
    expect(countFilled(pages)).toBe(2);
  });

  it("appends at the end when no empty slot exists", () => {
    let pages = [["A", "B", "C"]];
    pages = addToFirstEmpty(pages, "d");
    expect(pages[0][3]).toBe("D");
  });

  it("ignores blank names", () => {
    const pages = [["A"]];
    expect(addToFirstEmpty(pages, "   ")).toBe(pages);
  });
});

describe("importIntoPages", () => {
  it("appends imported names after existing filled ones", () => {
    const pages = importIntoPages(setCard([[]], 4, "luis"), ["maria", "pedro"]);
    const flat = flattenPages(pages);
    expect(flat).toContain("LUIS");
    expect(flat).toContain("MARIA");
    expect(flat).toContain("PEDRO");
  });
});

describe("addPage / removeLastPage / clearPages", () => {
  it("addPage appends an empty page", () => {
    expect(addPage([[]])).toEqual([[], []]);
  });

  it("removeLastPage keeps at least one page", () => {
    expect(removeLastPage([[]])).toEqual([[]]);
    expect(removeLastPage([[], [], []])).toEqual([[], []]);
  });

  it("clearPages resets to a single empty page", () => {
    expect(clearPages()).toEqual([[]]);
  });
});
