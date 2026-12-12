import { afterEach, describe, expect, it, vi } from "vitest";

const { createClientMock, uploadMock, getPublicUrlMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  uploadMock: vi.fn(),
  getPublicUrlMock: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: (url: string, key: string) => {
    createClientMock(url, key);
    return {
      storage: {
        from: () => ({
          upload: uploadMock,
          getPublicUrl: getPublicUrlMock,
        }),
      },
    };
  },
}));

import { uploadFile } from "@/lib/storage";

describe("storage uploads", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    createClientMock.mockReset();
    uploadMock.mockReset();
    getPublicUrlMock.mockReset();
  });

  it("uses the document ID instead of the user filename as the storage path", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";
    uploadMock.mockResolvedValue({ error: null });
    getPublicUrlMock.mockReturnValue({
      data: { publicUrl: "https://example.supabase.co/file" },
    });

    await uploadFile("workspace-1", "document-1", "report #?.pdf", Buffer.from("data"));

    expect(uploadMock).toHaveBeenCalledWith(
      "workspace-1/document-1",
      expect.any(Buffer),
      { upsert: true },
    );
    expect(getPublicUrlMock).toHaveBeenCalledWith("workspace-1/document-1");
  });

  it("normalizes a REST API URL to the Supabase project base URL", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL =
      "https://example.supabase.co/rest/v1/";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";
    uploadMock.mockResolvedValue({ error: null });
    getPublicUrlMock.mockReturnValue({
      data: { publicUrl: "https://example.supabase.co/file" },
    });

    await uploadFile("workspace-1", "document-1", "report.pdf", Buffer.from("data"));

    expect(createClientMock).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "test-key",
    );
  });
});
