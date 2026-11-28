import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";

const cols = [
  { key: "name", label: "Name" },
  { key: "note", label: "Note" },
  { key: "n", label: "Amount" },
];

describe("toCsv", () => {
  it("starts with a BOM and a header row, CRLF line ends", () => {
    expect(toCsv([], cols)).toBe("﻿Name,Note,Amount\r\n");
  });
  it("quotes commas, quotes and new lines", () => {
    const out = toCsv([{ name: "Ali", note: 'He said "hi", ok\nnext', n: 5 }], cols);
    expect(out.split("\r\n")[1]).toBe('Ali,"He said ""hi"", ok\nnext",5');
  });
  it("keeps Urdu text as is", () => {
    expect(toCsv([{ name: "حساب", note: null, n: undefined }], cols).split("\r\n")[1]).toBe("حساب,,");
  });
  it("defuses spreadsheet formulas in text but not numbers", () => {
    const out = toCsv([{ name: "=HYPERLINK(1)", note: "+x", n: -500 }], cols);
    expect(out.split("\r\n")[1]).toBe("'=HYPERLINK(1),'+x,-500");
  });
});
