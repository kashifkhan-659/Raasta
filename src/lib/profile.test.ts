import { describe, expect, it } from "vitest";
import { decodeShare, encodeShare, SAMPLE_PROFILE } from "./profile";

describe("share link", () => {
  it("round-trips the profile without marks", () => {
    const back = decodeShare(encodeShare({ ...SAMPLE_PROFILE, shortlist: ["nust", "fast"] }))!;
    expect(back.fields).toEqual(SAMPLE_PROFILE.fields);
    expect(back.shortlist).toEqual(["nust", "fast"]);
    expect(back.marks).toBeUndefined();
    expect(back.isSample).toBeUndefined();
    expect(encodeShare(SAMPLE_PROFILE)).toMatch(/^[\w-]+$/);
  });
  it("rejects garbage", () => {
    expect(decodeShare("not-base64!!")).toBeNull();
    expect(decodeShare(btoa('{"stage":"x"}'))).toBeNull();
  });
});
