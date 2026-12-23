import { describe, expect, it } from "vitest";
import { decodedXdrToPlainText } from "./plain-text";
import type { XdrDecodeResult } from "./identify";

describe("decodedXdrToPlainText", () => {
  it("renders the type and one Label: value line per field", () => {
    const result: XdrDecodeResult = {
      type: "TransactionEnvelope",
      partial: false,
      fields: [
        { label: "Envelope type", value: "envelopeTypeTx" },
        { label: "Fee", value: "100 stroops" },
        { label: "Operations", value: "invokeHostFunction" },
      ],
    };

    expect(decodedXdrToPlainText(result)).toBe(
      [
        "Type: TransactionEnvelope",
        "Envelope type: envelopeTypeTx",
        "Fee: 100 stroops",
        "Operations: invokeHostFunction",
      ].join("\n")
    );
  });

  it("indents continuation lines so nested values keep their shape", () => {
    const result: XdrDecodeResult = {
      type: "ScVal",
      partial: false,
      fields: [
        { label: "ScVal type", value: "scvMap" },
        {
          label: "Value",
          value: JSON.stringify({ operations: [{ type: "payment", amount: "10" }] }, null, 2),
        },
      ],
    };

    expect(decodedXdrToPlainText(result)).toBe(
      [
        "Type: ScVal",
        "ScVal type: scvMap",
        'Value: {',
        '    "operations": [',
        "      {",
        '        "type": "payment",',
        '        "amount": "10"',
        "      }",
        "    ]",
        "  }",
      ].join("\n")
    );
  });

  it("spells out empty and whitespace-only values instead of leaving a blank", () => {
    const result: XdrDecodeResult = {
      type: "ScVal",
      partial: false,
      fields: [
        { label: "Value", value: "" },
        { label: "Memo", value: "   " },
      ],
    };

    expect(decodedXdrToPlainText(result)).toBe(
      ["Type: ScVal", "Value: (empty)", "Memo: (empty)"].join("\n")
    );
  });

  it("notes a partial decode instead of implying the type is the whole result", () => {
    const result: XdrDecodeResult = { type: "LedgerEntry", partial: true, fields: [] };

    expect(decodedXdrToPlainText(result)).toBe(
      [
        "Type: LedgerEntry",
        "Partially decoded: fields could not be read, so none are shown.",
      ].join("\n")
    );
  });

  it("renders just the type when there are no fields and it is not partial", () => {
    const result: XdrDecodeResult = { type: "TransactionMeta", partial: false, fields: [] };

    expect(decodedXdrToPlainText(result)).toBe("Type: TransactionMeta");
  });
});
