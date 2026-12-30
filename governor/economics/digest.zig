const Sha256 = @import("std").crypto.hash.sha2.Sha256;
export fn digest(src: [*]const u8, len: usize, dst: *[32]u8) void {
    Sha256.hash(src[0..len], dst, .{});
}
