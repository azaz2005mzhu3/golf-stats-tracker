import test from "node:test";
import assert from "node:assert/strict";
import { searchCourseImage } from "../src/course-images.js";

async function withMockedFetch(mockFetch, action) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mockFetch;
  try {
    return await action();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test("searches Commons for the course and returns a safe image with attribution", async () => {
  let requestUrl;
  const result = await withMockedFetch(async (url) => {
    requestUrl = new URL(url);
    return {
      ok: true,
      json: async () => ({
        query: {
          pages: {
            1: {
              title: "File:Pinehurst No. 2.jpg",
              imageinfo: [{
                thumburl: "https://thumb.wikimedia.org/example.jpg",
                descriptionurl: "https://commons.wikimedia.org/wiki/File:Pinehurst_No._2.jpg",
                extmetadata: {
                  Artist: { value: "A &amp; B" },
                  LicenseShortName: { value: "CC BY-SA 4.0" }
                }
              }]
            }
          }
        }
      })
    };
  }, () => searchCourseImage("Pinehurst"));

  assert.equal(requestUrl.searchParams.get("gsrsearch"), "Pinehurst golf course");
  assert.equal(result.title, "Pinehurst No. 2.jpg");
  assert.equal(result.artist, "A & B");
  assert.equal(result.license, "CC BY-SA 4.0");
  assert.match(result.imageUrl, /^https:\/\/thumb\.wikimedia\.org\//);
});

test("ignores Commons results that do not provide safe image and source URLs", async () => {
  const result = await withMockedFetch(async () => ({
    ok: true,
    json: async () => ({
      query: {
        pages: {
          1: {
            title: "File:Not a trusted image.jpg",
            imageinfo: [{
              thumburl: "https://images.example.com/photo.jpg",
              descriptionurl: "https://commons.wikimedia.org/wiki/File:Not_a_trusted_image.jpg"
            }]
          }
        }
      }
    })
  }), () => searchCourseImage("Test course"));

  assert.equal(result, null);
});

test("does not return an image with no course-name match", async () => {
  const result = await withMockedFetch(async () => ({
    ok: true,
    json: async () => ({
      query: {
        pages: {
          1: {
            title: "File:Generic golf course.jpg",
            imageinfo: [{
              thumburl: "https://thumb.wikimedia.org/golf.jpg",
              descriptionurl: "https://commons.wikimedia.org/wiki/File:Generic_golf_course.jpg"
            }]
          }
        }
      }
    })
  }), () => searchCourseImage("Pinehurst"));

  assert.equal(result, null);
});
