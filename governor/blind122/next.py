"""Recover the independent second time window without changing the first fetcher."""
import archive
archive.ranges = {"repeat": (138001,139000)}
archive.main()
