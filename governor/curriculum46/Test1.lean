import Trace
import Panel
open SSGI.Curriculum
set_option autoImplicit false
set_option maxHeartbeats 2000000

open SSGI SSGI.Search SSGI.Learn

def pT001 : Panel := ⟨true, true, [⟨1, 2, 3, true⟩, ⟨6, 5, 4, true⟩, ⟨4, 6, 4, true⟩, ⟨5, 3, 1, true⟩, ⟨2, 0, 2, true⟩, ⟨3, 1, 3, true⟩, ⟨0, 4, 5, false⟩]⟩
theorem okT001 : correct pT001 ⟨1, 1, 6, 6, 5, 6, 4⟩ true := by decide
def hT001 : History := ⟨61, sample 1 32 43 24 49 12, [⟨1, .convert, 19⟩, ⟨2, .redeemC, 3⟩, ⟨3, .redeemN, 12⟩, ⟨4, .convert, 8⟩, ⟨5, .invoice, 20⟩, ⟨6, .invoice, 8⟩, ⟨7, .invoice, 18⟩, ⟨8, .redeemC, 14⟩, ⟨9, .redeemN, 23⟩]⟩
theorem batchT001 : Valid hT001 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT002 : Panel := ⟨true, true, [⟨4, 3, 6, true⟩, ⟨0, 2, 6, true⟩, ⟨1, 4, 0, false⟩, ⟨5, 6, 2, false⟩, ⟨3, 5, 6, true⟩, ⟨2, 0, 0, true⟩, ⟨6, 1, 6, true⟩]⟩
theorem okT002 : correct pT002 ⟨1, 1, 6, 6, 3, 5, 2⟩ false := by decide
def hT002 : History := ⟨45, sample 22 27 3 20 44 2, [⟨1, .redeemC, 7⟩, ⟨2, .convert, 17⟩, ⟨3, .convert, 10⟩, ⟨4, .redeemC, 8⟩, ⟨5, .invoice, 14⟩, ⟨6, .invoice, 13⟩, ⟨7, .invoice, 7⟩, ⟨8, .invoice, 4⟩, ⟨1, .withdraw, 16⟩]⟩
theorem batchT002 : Valid hT002 [0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT003 : Panel := ⟨true, true, [⟨0, 5, 5, true⟩, ⟨2, 1, 2, false⟩, ⟨0, 6, 0, false⟩, ⟨0, 3, 3, true⟩, ⟨2, 0, 5, true⟩, ⟨1, 2, 3, false⟩, ⟨2, 4, 6, true⟩]⟩
theorem okT003 : correct pT003 ⟨1, 1, 4, 6, 5, 4, 3⟩ false := by decide
def hT003 : History := ⟨48, sample 25 47 7 28 33 11, [⟨1, .invoice, 11⟩, ⟨2, .invoice, 13⟩, ⟨3, .invoice, 8⟩, ⟨4, .redeemC, 18⟩, ⟨5, .convert, 17⟩, ⟨6, .withdraw, 21⟩, ⟨7, .convert, 7⟩, ⟨8, .convert, 14⟩, ⟨9, .convert, 8⟩, ⟨10, .redeemC, 4⟩]⟩
theorem batchT003 : Valid hT003 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT004 : Panel := ⟨true, true, [⟨2, 0, 6, false⟩, ⟨0, 3, 5, true⟩, ⟨0, 2, 1, false⟩, ⟨1, 2, 6, true⟩, ⟨1, 0, 0, true⟩, ⟨3, 1, 1, true⟩, ⟨0, 3, 2, true⟩]⟩
theorem okT004 : correct pT004 ⟨1, 1, 4, 5, 5, 5, 5⟩ false := by decide
def hT004 : History := ⟨17, sample 12 1 52 42 12 6, [⟨1, .redeemN, 19⟩, ⟨2, .redeemC, 5⟩, ⟨3, .invoice, 8⟩, ⟨4, .redeemC, 20⟩, ⟨5, .withdraw, 6⟩, ⟨6, .withdraw, 5⟩, ⟨7, .redeemC, 8⟩, ⟨8, .redeemN, 3⟩, ⟨9, .redeemC, 5⟩, ⟨10, .voteReward, 4⟩]⟩
theorem batchT004 : Valid hT004 [0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT005 : Panel := ⟨true, true, [⟨0, 4, 6, true⟩, ⟨3, 2, 5, true⟩, ⟨2, 1, 3, true⟩, ⟨3, 0, 1, true⟩, ⟨2, 3, 0, false⟩, ⟨1, 0, 2, false⟩, ⟨0, 1, 3, true⟩]⟩
theorem okT005 : correct pT005 ⟨1, 1, 5, 5, 6, 5, 4⟩ true := by decide
def hT005 : History := ⟨50, sample 16 61 17 4 44 6, [⟨1, .convert, 15⟩, ⟨2, .invoice, 2⟩, ⟨3, .invoice, 8⟩, ⟨4, .convert, 10⟩, ⟨5, .convert, 22⟩, ⟨6, .convert, 9⟩, ⟨7, .redeemN, 14⟩, ⟨8, .invoice, 16⟩, ⟨9, .withdraw, 8⟩, ⟨10, .invoice, 17⟩, ⟨11, .withdraw, 3⟩]⟩
theorem batchT005 : Valid hT005 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT006 : Panel := ⟨true, true, [⟨5, 1, 6, true⟩, ⟨3, 4, 5, true⟩, ⟨1, 2, 1, true⟩, ⟨4, 0, 5, true⟩, ⟨0, 6, 0, true⟩, ⟨2, 5, 0, false⟩, ⟨6, 3, 4, true⟩]⟩
theorem okT006 : correct pT006 ⟨1, 1, 6, 6, 5, 6, 5⟩ true := by decide
def hT006 : History := ⟨33, sample 53 9 48 32 45 9, [⟨1, .withdraw, 8⟩, ⟨2, .redeemN, 3⟩, ⟨3, .withdraw, 19⟩, ⟨4, .convert, 4⟩, ⟨5, .redeemN, 18⟩, ⟨6, .invoice, 3⟩, ⟨7, .redeemC, 10⟩, ⟨8, .invoice, 15⟩, ⟨9, .redeemC, 18⟩, ⟨10, .withdraw, 21⟩, ⟨11, .invoice, 25⟩]⟩
theorem batchT006 : Valid hT006 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT007 : Panel := ⟨true, true, [⟨1, 2, 6, true⟩, ⟨0, 0, 6, false⟩, ⟨3, 1, 0, false⟩, ⟨3, 0, 0, false⟩, ⟨2, 0, 2, true⟩, ⟨0, 1, 0, true⟩, ⟨1, 1, 1, true⟩]⟩
theorem okT007 : correct pT007 ⟨1, 1, 5, 4, 4, 4, 4⟩ false := by decide
def hT007 : History := ⟨25, sample 54 38 61 23 23 5, [⟨1, .redeemC, 8⟩, ⟨2, .invoice, 16⟩, ⟨3, .redeemN, 24⟩, ⟨4, .redeemN, 21⟩, ⟨5, .withdraw, 18⟩, ⟨6, .convert, 6⟩, ⟨7, .withdraw, 18⟩, ⟨8, .redeemC, 5⟩, ⟨9, .convert, 24⟩, ⟨10, .withdraw, 14⟩, ⟨11, .redeemC, 9⟩, ⟨12, .redeemN, 13⟩]⟩
theorem batchT007 : Valid hT007 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT008 : Panel := ⟨false, true, [⟨2, 3, 3, true⟩, ⟨3, 1, 6, true⟩, ⟨1, 4, 3, true⟩, ⟨0, 5, 6, true⟩, ⟨4, 2, 6, true⟩, ⟨5, 0, 0, false⟩, ⟨6, 0, 5, false⟩]⟩
theorem okT008 : correct pT008 ⟨0, 1, 6, 5, 4, 5, 2⟩ false := by decide
def hT008 : History := ⟨13, sample 47 30 71 18 7 9, [⟨1, .redeemC, 18⟩, ⟨2, .withdraw, 17⟩, ⟨3, .convert, 10⟩, ⟨4, .redeemN, 23⟩, ⟨5, .withdraw, 17⟩, ⟨6, .redeemN, 5⟩, ⟨7, .convert, 10⟩, ⟨8, .convert, 6⟩, ⟨9, .withdraw, 5⟩, ⟨10, .redeemN, 16⟩, ⟨11, .redeemN, 23⟩, ⟨12, .convert, 5⟩]⟩
theorem batchT008 : Valid hT008 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT009 : Panel := ⟨true, true, [⟨6, 1, 0, true⟩, ⟨3, 3, 0, true⟩, ⟨4, 0, 5, false⟩, ⟨5, 2, 0, true⟩, ⟨2, 0, 0, true⟩, ⟨1, 1, 0, true⟩, ⟨0, 3, 0, true⟩]⟩
theorem okT009 : correct pT009 ⟨1, 1, 6, 5, 2, 6, 1⟩ false := by decide
def hT009 : History := ⟨56, sample 36 31 0 15 56 7, [⟨1, .invoice, 18⟩, ⟨2, .withdraw, 9⟩, ⟨3, .redeemC, 2⟩, ⟨4, .invoice, 15⟩, ⟨5, .convert, 5⟩, ⟨6, .invoice, 16⟩, ⟨7, .withdraw, 22⟩, ⟨8, .redeemC, 12⟩, ⟨9, .convert, 20⟩]⟩
theorem batchT009 : Valid hT009 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT010 : Panel := ⟨true, false, [⟨5, 2, 3, true⟩, ⟨1, 1, 3, false⟩, ⟨6, 0, 4, true⟩, ⟨4, 4, 6, true⟩, ⟨0, 5, 2, true⟩, ⟨2, 3, 5, true⟩, ⟨3, 6, 0, true⟩]⟩
theorem okT010 : correct pT010 ⟨1, 0, 6, 6, 6, 6, 6⟩ false := by decide
def hT010 : History := ⟨6, sample 21 7 43 26 10 3, [⟨1, .withdraw, 3⟩, ⟨2, .redeemN, 24⟩, ⟨3, .withdraw, 10⟩, ⟨4, .invoice, 2⟩, ⟨5, .redeemC, 21⟩, ⟨6, .redeemC, 3⟩, ⟨7, .redeemN, 18⟩, ⟨8, .withdraw, 4⟩, ⟨9, .redeemC, 27⟩]⟩
theorem batchT010 : Valid hT010 [0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT011 : Panel := ⟨true, true, [⟨3, 2, 2, true⟩, ⟨0, 0, 5, false⟩, ⟨2, 6, 0, false⟩, ⟨1, 4, 1, true⟩, ⟨4, 5, 6, true⟩, ⟨0, 3, 4, true⟩, ⟨4, 1, 3, true⟩]⟩
theorem okT011 : correct pT011 ⟨1, 1, 5, 6, 7, 5, 5⟩ true := by decide
def hT011 : History := ⟨72, sample 51 28 21 6 59 16, [⟨1, .redeemC, 5⟩, ⟨2, .invoice, 24⟩, ⟨3, .redeemN, 14⟩, ⟨4, .convert, 9⟩, ⟨5, .convert, 19⟩, ⟨6, .withdraw, 8⟩, ⟨7, .invoice, 19⟩, ⟨8, .withdraw, 18⟩, ⟨9, .invoice, 13⟩, ⟨10, .withdraw, 18⟩]⟩
theorem batchT011 : Valid hT011 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT012 : Panel := ⟨true, true, [⟨2, 1, 6, true⟩, ⟨0, 0, 6, true⟩, ⟨3, 3, 6, true⟩, ⟨5, 3, 6, false⟩, ⟨4, 2, 6, true⟩, ⟨6, 0, 6, true⟩, ⟨1, 1, 5, false⟩]⟩
theorem okT012 : correct pT012 ⟨1, 1, 6, 5, 2, 5, 1⟩ false := by decide
def hT012 : History := ⟨47, sample 25 45 27 28 47 2, [⟨1, .redeemN, 6⟩, ⟨2, .convert, 20⟩, ⟨3, .redeemN, 17⟩, ⟨4, .withdraw, 18⟩, ⟨5, .redeemC, 14⟩, ⟨6, .invoice, 14⟩, ⟨7, .invoice, 13⟩, ⟨8, .invoice, 17⟩, ⟨9, .convert, 22⟩, ⟨1, .redeemC, 11⟩]⟩
theorem batchT012 : Valid hT012 [0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT013 : Panel := ⟨true, true, [⟨0, 2, 5, false⟩, ⟨0, 5, 5, true⟩, ⟨1, 0, 5, true⟩, ⟨2, 1, 4, true⟩, ⟨2, 4, 5, false⟩, ⟨0, 6, 4, true⟩, ⟨1, 3, 4, true⟩]⟩
theorem okT013 : correct pT013 ⟨1, 1, 4, 6, 2, 5, 2⟩ false := by decide
def hT013 : History := ⟨40, sample 41 0 36 47 31 4, [⟨1, .withdraw, 16⟩, ⟨2, .redeemN, 8⟩, ⟨3, .invoice, 18⟩, ⟨4, .withdraw, 24⟩, ⟨5, .invoice, 12⟩, ⟨6, .redeemC, 9⟩, ⟨7, .redeemC, 19⟩, ⟨8, .redeemN, 4⟩, ⟨9, .redeemC, 10⟩, ⟨10, .redeemC, 2⟩, ⟨11, .redeemN, 18⟩]⟩
theorem batchT013 : Valid hT013 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT014 : Panel := ⟨true, true, [⟨1, 4, 5, true⟩, ⟨5, 2, 4, true⟩, ⟨4, 0, 3, true⟩, ⟨0, 2, 5, false⟩, ⟨3, 3, 0, true⟩, ⟨2, 0, 6, true⟩, ⟨6, 1, 0, false⟩]⟩
theorem okT014 : correct pT014 ⟨1, 1, 6, 5, 5, 5, 5⟩ true := by decide
def hT014 : History := ⟨32, sample 16 80 4 24 35 2, [⟨1, .convert, 18⟩, ⟨2, .convert, 20⟩, ⟨3, .redeemN, 4⟩, ⟨4, .convert, 17⟩, ⟨5, .withdraw, 9⟩, ⟨6, .convert, 9⟩, ⟨7, .withdraw, 6⟩, ⟨8, .redeemC, 22⟩, ⟨9, .invoice, 7⟩, ⟨10, .convert, 14⟩, ⟨11, .voteReward, 4⟩]⟩
theorem batchT014 : Valid hT014 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT015 : Panel := ⟨true, true, [⟨1, 1, 6, true⟩, ⟨0, 3, 2, true⟩, ⟨3, 2, 3, false⟩, ⟨6, 0, 1, true⟩, ⟨5, 2, 0, true⟩, ⟨4, 4, 1, true⟩, ⟨2, 0, 6, true⟩]⟩
theorem okT015 : correct pT015 ⟨1, 1, 6, 5, 5, 6, 4⟩ true := by decide
def hT015 : History := ⟨28, sample 2 98 51 32 10 16, [⟨1, .redeemN, 16⟩, ⟨2, .convert, 2⟩, ⟨3, .redeemN, 11⟩, ⟨4, .redeemN, 23⟩, ⟨5, .convert, 24⟩, ⟨6, .invoice, 5⟩, ⟨7, .redeemC, 3⟩, ⟨8, .withdraw, 2⟩, ⟨9, .convert, 24⟩, ⟨10, .convert, 24⟩, ⟨11, .convert, 16⟩, ⟨12, .redeemC, 21⟩]⟩
theorem batchT015 : Valid hT015 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT016 : Panel := ⟨true, true, [⟨2, 5, 1, true⟩, ⟨1, 1, 1, false⟩, ⟨1, 4, 4, false⟩, ⟨0, 3, 4, false⟩, ⟨0, 2, 1, true⟩, ⟨2, 6, 1, true⟩, ⟨3, 0, 1, true⟩]⟩
theorem okT016 : correct pT016 ⟨1, 1, 5, 6, 2, 4, 1⟩ false := by decide
def hT016 : History := ⟨24, sample 11 38 50 55 26 12, [⟨1, .invoice, 5⟩, ⟨2, .redeemC, 19⟩, ⟨3, .withdraw, 9⟩, ⟨4, .redeemN, 11⟩, ⟨5, .redeemN, 24⟩, ⟨6, .redeemN, 13⟩, ⟨7, .convert, 11⟩, ⟨8, .convert, 23⟩, ⟨9, .redeemC, 13⟩, ⟨10, .invoice, 6⟩, ⟨11, .convert, 2⟩, ⟨12, .invoice, 13⟩]⟩
theorem batchT016 : Valid hT016 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT017 : Panel := ⟨true, true, [⟨2, 2, 6, true⟩, ⟨0, 0, 1, true⟩, ⟨1, 2, 4, true⟩, ⟨3, 1, 3, false⟩, ⟨0, 0, 3, true⟩, ⟨3, 4, 5, false⟩, ⟨1, 3, 2, true⟩]⟩
theorem okT017 : correct pT017 ⟨1, 1, 5, 5, 6, 5, 5⟩ true := by decide
def hT017 : History := ⟨27, sample 22 25 25 17 21 3, [⟨1, .redeemN, 3⟩, ⟨2, .withdraw, 2⟩, ⟨3, .redeemN, 4⟩, ⟨4, .redeemC, 10⟩, ⟨5, .invoice, 14⟩, ⟨6, .invoice, 4⟩, ⟨7, .convert, 19⟩, ⟨8, .redeemN, 16⟩, ⟨9, .withdraw, 13⟩]⟩
theorem batchT017 : Valid hT017 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT018 : Panel := ⟨true, false, [⟨5, 0, 3, true⟩, ⟨4, 0, 3, true⟩, ⟨2, 3, 3, true⟩, ⟨0, 1, 3, true⟩, ⟨1, 3, 3, true⟩, ⟨3, 2, 3, true⟩, ⟨6, 2, 3, true⟩]⟩
theorem okT018 : correct pT018 ⟨1, 0, 6, 5, 1, 7, 1⟩ false := by decide
def hT018 : History := ⟨37, sample 47 7 28 22 26 15, [⟨1, .invoice, 22⟩, ⟨2, .redeemC, 16⟩, ⟨3, .withdraw, 2⟩, ⟨4, .withdraw, 7⟩, ⟨5, .withdraw, 12⟩, ⟨6, .withdraw, 18⟩, ⟨7, .redeemN, 22⟩, ⟨8, .withdraw, 7⟩, ⟨9, .redeemN, 7⟩]⟩
theorem batchT018 : Valid hT018 [0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT019 : Panel := ⟨true, true, [⟨0, 0, 6, true⟩, ⟨2, 2, 2, false⟩, ⟨1, 0, 6, true⟩, ⟨1, 3, 2, false⟩, ⟨1, 1, 6, true⟩, ⟨0, 1, 4, false⟩, ⟨0, 2, 6, true⟩]⟩
theorem okT019 : correct pT019 ⟨1, 1, 4, 5, 3, 4, 1⟩ false := by decide
def hT019 : History := ⟨43, sample 28 9 56 41 37 13, [⟨1, .convert, 4⟩, ⟨2, .redeemN, 15⟩, ⟨3, .withdraw, 3⟩, ⟨4, .redeemC, 17⟩, ⟨5, .withdraw, 24⟩, ⟨6, .redeemC, 22⟩, ⟨7, .invoice, 14⟩, ⟨8, .invoice, 16⟩, ⟨9, .redeemN, 17⟩, ⟨10, .redeemN, 17⟩]⟩
theorem batchT019 : Valid hT019 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT020 : Panel := ⟨true, true, [⟨2, 1, 1, false⟩, ⟨4, 0, 0, true⟩, ⟨1, 2, 1, true⟩, ⟨3, 3, 0, true⟩, ⟨4, 1, 1, true⟩, ⟨0, 0, 0, true⟩, ⟨0, 2, 1, true⟩]⟩
theorem okT020 : correct pT020 ⟨1, 1, 5, 5, 2, 6, 2⟩ false := by decide
def hT020 : History := ⟨24, sample 1 15 32 81 19 9, [⟨1, .redeemN, 22⟩, ⟨2, .redeemC, 21⟩, ⟨3, .convert, 10⟩, ⟨4, .redeemC, 18⟩, ⟨5, .redeemC, 5⟩, ⟨6, .redeemN, 6⟩, ⟨7, .redeemC, 16⟩, ⟨8, .redeemC, 17⟩, ⟨9, .invoice, 12⟩, ⟨10, .redeemN, 33⟩]⟩
theorem batchT020 : Valid hT020 [0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT021 : Panel := ⟨true, true, [⟨2, 6, 0, true⟩, ⟨1, 1, 3, true⟩, ⟨0, 0, 6, true⟩, ⟨6, 5, 4, true⟩, ⟨3, 2, 2, false⟩, ⟨5, 4, 2, true⟩, ⟨4, 3, 1, true⟩]⟩
theorem okT021 : correct pT021 ⟨1, 1, 6, 6, 6, 6, 6⟩ true := by decide
def hT021 : History := ⟨42, sample 47 23 43 18 31 12, [⟨1, .redeemC, 6⟩, ⟨2, .redeemN, 3⟩, ⟨3, .invoice, 17⟩, ⟨4, .redeemC, 8⟩, ⟨5, .invoice, 10⟩, ⟨6, .convert, 13⟩, ⟨7, .redeemN, 18⟩, ⟨8, .convert, 4⟩, ⟨9, .redeemN, 16⟩, ⟨10, .withdraw, 21⟩, ⟨11, .withdraw, 18⟩]⟩
theorem batchT021 : Valid hT021 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT022 : Panel := ⟨true, true, [⟨0, 1, 0, true⟩, ⟨3, 2, 3, false⟩, ⟨1, 0, 6, false⟩, ⟨4, 0, 0, true⟩, ⟨6, 2, 0, true⟩, ⟨5, 0, 0, true⟩, ⟨2, 1, 5, false⟩]⟩
theorem okT022 : correct pT022 ⟨1, 1, 6, 4, 4, 4, 1⟩ false := by decide
def hT022 : History := ⟨65, sample 15 47 3 26 57 13, [⟨1, .invoice, 10⟩, ⟨2, .invoice, 11⟩, ⟨3, .invoice, 13⟩, ⟨4, .convert, 17⟩, ⟨5, .convert, 9⟩, ⟨6, .withdraw, 13⟩, ⟨7, .convert, 14⟩, ⟨8, .invoice, 15⟩, ⟨9, .invoice, 3⟩, ⟨10, .redeemC, 14⟩, ⟨1, .redeemC, 11⟩]⟩
theorem batchT022 : Valid hT022 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT023 : Panel := ⟨true, true, [⟨6, 1, 0, true⟩, ⟨0, 0, 1, true⟩, ⟨2, 0, 3, false⟩, ⟨3, 2, 4, true⟩, ⟨1, 3, 0, false⟩, ⟨5, 1, 2, true⟩, ⟨4, 3, 5, true⟩]⟩
theorem okT023 : correct pT023 ⟨1, 1, 6, 5, 6, 5, 5⟩ true := by decide
def hT023 : History := ⟨46, sample 27 10 48 64 37 3, [⟨1, .redeemN, 21⟩, ⟨2, .redeemC, 18⟩, ⟨3, .redeemC, 15⟩, ⟨4, .withdraw, 19⟩, ⟨5, .withdraw, 4⟩, ⟨6, .convert, 3⟩, ⟨7, .convert, 7⟩, ⟨8, .invoice, 13⟩, ⟨9, .redeemC, 19⟩, ⟨10, .redeemN, 22⟩, ⟨11, .invoice, 23⟩, ⟨12, .redeemC, 4⟩]⟩
theorem batchT023 : Valid hT023 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT024 : Panel := ⟨true, true, [⟨3, 6, 1, true⟩, ⟨5, 5, 4, false⟩, ⟨1, 1, 1, true⟩, ⟨2, 2, 2, true⟩, ⟨4, 0, 1, true⟩, ⟨6, 3, 0, false⟩, ⟨0, 4, 0, true⟩]⟩
theorem okT024 : correct pT024 ⟨1, 1, 6, 6, 4, 5, 3⟩ true := by decide
def hT024 : History := ⟨32, sample 28 47 44 10 19 11, [⟨1, .redeemN, 10⟩, ⟨2, .invoice, 14⟩, ⟨3, .redeemN, 2⟩, ⟨4, .withdraw, 13⟩, ⟨5, .convert, 5⟩, ⟨6, .withdraw, 12⟩, ⟨7, .convert, 23⟩, ⟨8, .redeemC, 7⟩, ⟨9, .convert, 11⟩, ⟨10, .redeemN, 18⟩, ⟨11, .redeemN, 10⟩, ⟨12, .raiseLimit, 4⟩]⟩
theorem batchT024 : Valid hT024 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT025 : Panel := ⟨false, true, [⟨4, 1, 5, false⟩, ⟨1, 2, 1, true⟩, ⟨0, 0, 0, true⟩, ⟨0, 5, 4, true⟩, ⟨3, 3, 2, true⟩, ⟨2, 6, 6, true⟩, ⟨2, 4, 3, true⟩]⟩
theorem okT025 : correct pT025 ⟨0, 1, 5, 6, 7, 6, 6⟩ false := by decide
def hT025 : History := ⟨24, sample 39 35 12 39 18 4, [⟨1, .invoice, 18⟩, ⟨2, .withdraw, 5⟩, ⟨3, .convert, 23⟩, ⟨4, .convert, 11⟩, ⟨5, .redeemC, 9⟩, ⟨6, .redeemC, 22⟩, ⟨7, .withdraw, 11⟩, ⟨8, .redeemN, 7⟩, ⟨9, .withdraw, 19⟩]⟩
theorem batchT025 : Valid hT025 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT026 : Panel := ⟨true, true, [⟨6, 2, 1, true⟩, ⟨0, 0, 1, true⟩, ⟨4, 1, 1, true⟩, ⟨5, 1, 1, true⟩, ⟨1, 2, 4, false⟩, ⟨3, 3, 2, true⟩, ⟨2, 0, 1, true⟩]⟩
theorem okT026 : correct pT026 ⟨1, 1, 6, 5, 3, 6, 2⟩ false := by decide
def hT026 : History := ⟨71, sample 34 24 5 37 113 14, [⟨1, .redeemC, 15⟩, ⟨2, .invoice, 16⟩, ⟨3, .withdraw, 22⟩, ⟨4, .convert, 17⟩, ⟨5, .invoice, 23⟩, ⟨6, .redeemN, 3⟩, ⟨7, .redeemC, 15⟩, ⟨8, .withdraw, 7⟩, ⟨9, .invoice, 58⟩]⟩
theorem batchT026 : Valid hT026 [0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT027 : Panel := ⟨true, true, [⟨6, 2, 0, true⟩, ⟨1, 4, 3, true⟩, ⟨0, 6, 5, true⟩, ⟨4, 1, 2, true⟩, ⟨3, 5, 1, true⟩, ⟨2, 0, 0, true⟩, ⟨5, 3, 4, true⟩]⟩
theorem okT027 : correct pT027 ⟨1, 1, 6, 6, 6, 7, 6⟩ true := by decide
def hT027 : History := ⟨23, sample 25 26 14 82 28 3, [⟨1, .convert, 19⟩, ⟨2, .redeemC, 14⟩, ⟨3, .redeemC, 15⟩, ⟨4, .redeemC, 20⟩, ⟨5, .withdraw, 24⟩, ⟨6, .redeemN, 9⟩, ⟨7, .invoice, 20⟩, ⟨8, .convert, 6⟩, ⟨9, .redeemC, 21⟩, ⟨10, .redeemC, 6⟩]⟩
theorem batchT027 : Valid hT027 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT028 : Panel := ⟨true, true, [⟨2, 3, 2, true⟩, ⟨5, 2, 2, true⟩, ⟨1, 0, 2, true⟩, ⟨4, 1, 4, true⟩, ⟨6, 2, 3, false⟩, ⟨3, 1, 2, true⟩, ⟨0, 0, 0, true⟩]⟩
theorem okT028 : correct pT028 ⟨1, 1, 6, 5, 4, 6, 3⟩ true := by decide
def hT028 : History := ⟨16, sample 27 13 81 11 6 3, [⟨1, .convert, 12⟩, ⟨2, .invoice, 4⟩, ⟨3, .withdraw, 23⟩, ⟨4, .invoice, 2⟩, ⟨5, .redeemN, 24⟩, ⟨6, .redeemC, 7⟩, ⟨7, .redeemN, 9⟩, ⟨8, .redeemN, 17⟩, ⟨9, .redeemN, 19⟩, ⟨10, .redeemN, 13⟩]⟩
theorem batchT028 : Valid hT028 [0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT029 : Panel := ⟨true, true, [⟨4, 0, 4, false⟩, ⟨0, 0, 6, true⟩, ⟨3, 3, 2, true⟩, ⟨0, 1, 2, true⟩, ⟨2, 1, 6, true⟩, ⟨1, 0, 5, true⟩, ⟨5, 2, 3, false⟩]⟩
theorem okT029 : correct pT029 ⟨1, 1, 5, 4, 5, 5, 3⟩ false := by decide
def hT029 : History := ⟨39, sample 19 5 41 28 41 3, [⟨1, .invoice, 5⟩, ⟨2, .invoice, 2⟩, ⟨3, .withdraw, 2⟩, ⟨4, .redeemN, 12⟩, ⟨5, .withdraw, 14⟩, ⟨6, .redeemN, 3⟩, ⟨7, .redeemC, 21⟩, ⟨8, .invoice, 5⟩, ⟨9, .redeemN, 20⟩, ⟨10, .invoice, 16⟩, ⟨11, .invoice, 5⟩]⟩
theorem batchT029 : Valid hT029 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT030 : Panel := ⟨true, true, [⟨2, 0, 6, true⟩, ⟨0, 3, 5, true⟩, ⟨0, 3, 2, true⟩, ⟨1, 0, 0, true⟩, ⟨1, 2, 4, true⟩, ⟨3, 1, 3, true⟩, ⟨0, 2, 1, true⟩]⟩
theorem okT030 : correct pT030 ⟨1, 1, 4, 5, 7, 7, 7⟩ false := by decide
def hT030 : History := ⟨29, sample 45 51 16 49 24 4, [⟨1, .withdraw, 22⟩, ⟨2, .convert, 22⟩, ⟨3, .invoice, 22⟩, ⟨4, .convert, 15⟩, ⟨5, .redeemC, 19⟩, ⟨6, .convert, 13⟩, ⟨7, .withdraw, 7⟩, ⟨8, .redeemN, 12⟩, ⟨9, .redeemC, 24⟩, ⟨10, .redeemN, 4⟩, ⟨11, .redeemN, 17⟩]⟩
theorem batchT030 : Valid hT030 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT031 : Panel := ⟨true, true, [⟨0, 0, 5, false⟩, ⟨2, 2, 5, true⟩, ⟨1, 0, 5, true⟩, ⟨6, 1, 5, false⟩, ⟨4, 1, 5, true⟩, ⟨3, 1, 5, false⟩, ⟨5, 0, 5, true⟩]⟩
theorem okT031 : correct pT031 ⟨1, 1, 6, 4, 1, 4, 1⟩ false := by decide
def hT031 : History := ⟨70, sample 55 39 27 27 56 12, [⟨1, .convert, 15⟩, ⟨2, .invoice, 16⟩, ⟨3, .withdraw, 13⟩, ⟨4, .convert, 3⟩, ⟨5, .invoice, 20⟩, ⟨6, .redeemC, 20⟩, ⟨7, .convert, 14⟩, ⟨8, .convert, 3⟩, ⟨9, .redeemN, 22⟩, ⟨10, .invoice, 19⟩, ⟨11, .withdraw, 21⟩, ⟨12, .withdraw, 18⟩]⟩
theorem batchT031 : Valid hT031 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT032 : Panel := ⟨true, true, [⟨5, 2, 5, true⟩, ⟨3, 1, 5, true⟩, ⟨2, 3, 5, true⟩, ⟨6, 1, 5, true⟩, ⟨4, 0, 5, true⟩, ⟨0, 0, 5, true⟩, ⟨1, 0, 5, true⟩]⟩
theorem okT032 : correct pT032 ⟨1, 1, 6, 4, 1, 7, 1⟩ false := by decide
def hT032 : History := ⟨16, sample 37 71 16 20 5 14, [⟨1, .redeemN, 8⟩, ⟨2, .withdraw, 19⟩, ⟨3, .convert, 19⟩, ⟨4, .convert, 3⟩, ⟨5, .convert, 4⟩, ⟨6, .redeemC, 13⟩, ⟨7, .withdraw, 2⟩, ⟨8, .convert, 10⟩, ⟨9, .withdraw, 16⟩, ⟨10, .redeemN, 2⟩, ⟨11, .convert, 5⟩, ⟨1, .convert, 24⟩]⟩
theorem batchT032 : Valid hT032 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT033 : Panel := ⟨true, true, [⟨2, 0, 2, true⟩, ⟨0, 0, 2, true⟩, ⟨1, 1, 1, true⟩, ⟨0, 3, 0, false⟩, ⟨1, 3, 0, true⟩, ⟨3, 4, 1, false⟩, ⟨3, 2, 5, false⟩]⟩
theorem okT033 : correct pT033 ⟨1, 1, 5, 5, 4, 4, 3⟩ false := by decide
def hT033 : History := ⟨31, sample 42 31 31 17 28 5, [⟨1, .redeemN, 15⟩, ⟨2, .withdraw, 23⟩, ⟨3, .redeemN, 13⟩, ⟨4, .redeemC, 11⟩, ⟨5, .withdraw, 17⟩, ⟨6, .convert, 18⟩, ⟨7, .invoice, 11⟩, ⟨8, .invoice, 15⟩, ⟨9, .convert, 11⟩]⟩
theorem batchT033 : Valid hT033 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT034 : Panel := ⟨true, true, [⟨3, 3, 2, true⟩, ⟨2, 0, 4, false⟩, ⟨0, 2, 5, false⟩, ⟨5, 1, 2, true⟩, ⟨6, 2, 6, true⟩, ⟨1, 1, 2, true⟩, ⟨4, 0, 2, true⟩]⟩
theorem okT034 : correct pT034 ⟨1, 1, 6, 5, 4, 5, 2⟩ false := by decide
def hT034 : History := ⟨8, sample 27 10 26 51 3 5, [⟨1, .redeemC, 21⟩, ⟨2, .withdraw, 10⟩, ⟨3, .redeemN, 4⟩, ⟨4, .redeemC, 16⟩, ⟨5, .withdraw, 9⟩, ⟨6, .convert, 7⟩, ⟨7, .redeemN, 5⟩, ⟨8, .redeemC, 9⟩, ⟨9, .voteReward, 4⟩]⟩
theorem batchT034 : Valid hT034 [0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT035 : Panel := ⟨true, true, [⟨3, 0, 6, true⟩, ⟨4, 2, 3, false⟩, ⟨0, 4, 0, true⟩, ⟨2, 1, 2, true⟩, ⟨1, 0, 2, true⟩, ⟨0, 3, 6, true⟩, ⟨3, 1, 5, false⟩]⟩
theorem okT035 : correct pT035 ⟨1, 1, 5, 5, 5, 5, 3⟩ true := by decide
def hT035 : History := ⟨0, sample 52 22 71 54 5 0, [⟨1, .redeemN, 22⟩, ⟨2, .redeemC, 24⟩, ⟨3, .withdraw, 22⟩, ⟨4, .convert, 20⟩, ⟨5, .redeemN, 22⟩, ⟨6, .redeemC, 10⟩, ⟨7, .redeemN, 7⟩, ⟨8, .withdraw, 24⟩, ⟨9, .redeemN, 19⟩, ⟨10, .redeemC, 15⟩]⟩
theorem batchT035 : Valid hT035 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT036 : Panel := ⟨true, true, [⟨2, 0, 4, true⟩, ⟨4, 3, 1, true⟩, ⟨1, 0, 3, true⟩, ⟨0, 2, 6, true⟩, ⟨3, 2, 2, false⟩, ⟨6, 0, 0, true⟩, ⟨5, 1, 0, true⟩]⟩
theorem okT036 : correct pT036 ⟨1, 1, 6, 4, 6, 6, 5⟩ false := by decide
def hT036 : History := ⟨43, sample 25 49 12 29 63 10, [⟨1, .convert, 17⟩, ⟨2, .convert, 12⟩, ⟨3, .invoice, 7⟩, ⟨4, .redeemN, 10⟩, ⟨5, .invoice, 2⟩, ⟨6, .redeemC, 15⟩, ⟨7, .invoice, 18⟩, ⟨8, .withdraw, 18⟩, ⟨9, .redeemC, 10⟩, ⟨10, .invoice, 34⟩]⟩
theorem batchT036 : Valid hT036 [0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT037 : Panel := ⟨false, true, [⟨0, 1, 5, true⟩, ⟨1, 0, 5, true⟩, ⟨4, 3, 5, true⟩, ⟨6, 2, 2, false⟩, ⟨5, 1, 5, true⟩, ⟨2, 3, 6, true⟩, ⟨3, 0, 6, true⟩]⟩
theorem okT037 : correct pT037 ⟨0, 1, 6, 5, 3, 6, 2⟩ false := by decide
def hT037 : History := ⟨31, sample 24 41 58 44 30 7, [⟨1, .redeemN, 23⟩, ⟨2, .convert, 8⟩, ⟨3, .redeemC, 18⟩, ⟨4, .redeemN, 13⟩, ⟨5, .invoice, 23⟩, ⟨6, .redeemC, 13⟩, ⟨7, .redeemC, 7⟩, ⟨8, .redeemN, 19⟩, ⟨9, .withdraw, 21⟩, ⟨10, .convert, 10⟩, ⟨11, .convert, 17⟩]⟩
theorem batchT037 : Valid hT037 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT038 : Panel := ⟨true, true, [⟨2, 2, 2, true⟩, ⟨0, 1, 1, false⟩, ⟨0, 0, 6, false⟩, ⟨1, 2, 2, false⟩, ⟨1, 1, 3, true⟩, ⟨2, 3, 2, true⟩, ⟨3, 0, 3, true⟩]⟩
theorem okT038 : correct pT038 ⟨1, 1, 5, 5, 4, 4, 2⟩ false := by decide
def hT038 : History := ⟨42, sample 43 30 15 51 39 6, [⟨1, .redeemC, 20⟩, ⟨2, .convert, 11⟩, ⟨3, .redeemN, 10⟩, ⟨4, .redeemC, 16⟩, ⟨5, .redeemC, 7⟩, ⟨6, .convert, 19⟩, ⟨7, .withdraw, 18⟩, ⟨8, .withdraw, 22⟩, ⟨9, .invoice, 13⟩, ⟨10, .invoice, 22⟩, ⟨11, .withdraw, 4⟩]⟩
theorem batchT038 : Valid hT038 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT039 : Panel := ⟨true, false, [⟨0, 6, 3, true⟩, ⟨2, 0, 3, false⟩, ⟨1, 5, 3, true⟩, ⟨6, 4, 5, false⟩, ⟨4, 2, 3, true⟩, ⟨3, 3, 3, true⟩, ⟨5, 1, 3, true⟩]⟩
theorem okT039 : correct pT039 ⟨1, 0, 6, 6, 2, 5, 1⟩ false := by decide
def hT039 : History := ⟨50, sample 7 18 49 54 37 16, [⟨1, .convert, 13⟩, ⟨2, .redeemN, 4⟩, ⟨3, .invoice, 9⟩, ⟨4, .invoice, 9⟩, ⟨5, .redeemC, 20⟩, ⟨6, .invoice, 16⟩, ⟨7, .redeemN, 21⟩, ⟨8, .redeemC, 22⟩, ⟨9, .redeemN, 8⟩, ⟨10, .redeemC, 9⟩, ⟨11, .convert, 3⟩, ⟨12, .redeemN, 16⟩]⟩
theorem batchT039 : Valid hT039 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT040 : Panel := ⟨true, false, [⟨1, 4, 3, true⟩, ⟨2, 2, 4, true⟩, ⟨2, 5, 0, false⟩, ⟨1, 6, 2, true⟩, ⟨3, 1, 1, true⟩, ⟨0, 3, 6, false⟩, ⟨0, 0, 5, true⟩]⟩
theorem okT040 : correct pT040 ⟨1, 0, 5, 6, 7, 5, 5⟩ false := by decide
def hT040 : History := ⟨72, sample 38 84 23 3 72 3, [⟨1, .redeemN, 18⟩, ⟨2, .invoice, 10⟩, ⟨3, .convert, 21⟩, ⟨4, .invoice, 22⟩, ⟨5, .withdraw, 16⟩, ⟨6, .invoice, 16⟩, ⟨7, .invoice, 21⟩, ⟨8, .convert, 21⟩, ⟨9, .redeemN, 3⟩, ⟨10, .withdraw, 15⟩, ⟨11, .convert, 17⟩, ⟨12, .redeemN, 24⟩]⟩
theorem batchT040 : Valid hT040 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT041 : Panel := ⟨true, true, [⟨3, 2, 5, true⟩, ⟨0, 0, 6, true⟩, ⟨1, 1, 2, true⟩, ⟨2, 4, 4, true⟩, ⟨3, 3, 3, true⟩, ⟨0, 0, 0, true⟩, ⟨4, 2, 2, true⟩]⟩
theorem okT041 : correct pT041 ⟨1, 1, 5, 5, 6, 7, 6⟩ true := by decide
def hT041 : History := ⟨51, sample 10 53 6 6 47 7, [⟨1, .invoice, 22⟩, ⟨2, .redeemC, 2⟩, ⟨3, .withdraw, 10⟩, ⟨4, .redeemN, 5⟩, ⟨5, .convert, 17⟩, ⟨6, .invoice, 14⟩, ⟨7, .convert, 17⟩, ⟨8, .convert, 18⟩, ⟨9, .invoice, 5⟩]⟩
theorem batchT041 : Valid hT041 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT042 : Panel := ⟨true, true, [⟨0, 0, 4, true⟩, ⟨1, 2, 2, true⟩, ⟨1, 1, 3, true⟩, ⟨3, 2, 3, true⟩, ⟨0, 0, 1, true⟩, ⟨2, 2, 3, false⟩, ⟨2, 0, 6, true⟩]⟩
theorem okT042 : correct pT042 ⟨1, 1, 5, 4, 5, 6, 5⟩ false := by decide
def hT042 : History := ⟨34, sample 2 45 22 35 20 15, [⟨1, .invoice, 11⟩, ⟨2, .redeemN, 3⟩, ⟨3, .convert, 19⟩, ⟨4, .convert, 12⟩, ⟨5, .convert, 8⟩, ⟨6, .redeemN, 17⟩, ⟨7, .redeemC, 6⟩, ⟨8, .redeemC, 21⟩, ⟨1, .invoice, 8⟩]⟩
theorem batchT042 : Valid hT042 [0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT043 : Panel := ⟨true, true, [⟨0, 1, 2, true⟩, ⟨2, 3, 2, true⟩, ⟨0, 2, 2, false⟩, ⟨1, 0, 1, true⟩, ⟨3, 4, 0, true⟩, ⟨4, 0, 0, true⟩, ⟨0, 3, 0, false⟩]⟩
theorem okT043 : correct pT043 ⟨1, 1, 4, 5, 3, 5, 3⟩ false := by decide
def hT043 : History := ⟨33, sample 74 25 6 47 25 3, [⟨1, .redeemC, 10⟩, ⟨2, .redeemC, 14⟩, ⟨3, .invoice, 16⟩, ⟨4, .redeemC, 20⟩, ⟨5, .withdraw, 14⟩, ⟨6, .invoice, 9⟩, ⟨7, .withdraw, 22⟩, ⟨8, .withdraw, 13⟩, ⟨9, .withdraw, 23⟩, ⟨10, .convert, 23⟩]⟩
theorem batchT043 : Valid hT043 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT044 : Panel := ⟨true, true, [⟨2, 1, 6, true⟩, ⟨4, 0, 5, true⟩, ⟨6, 2, 4, false⟩, ⟨0, 0, 1, true⟩, ⟨1, 1, 5, true⟩, ⟨3, 0, 1, true⟩, ⟨5, 1, 6, true⟩]⟩
theorem okT044 : correct pT044 ⟨1, 1, 6, 4, 4, 6, 3⟩ false := by decide
def hT044 : History := ⟨51, sample 37 28 25 24 42 9, [⟨1, .convert, 6⟩, ⟨2, .invoice, 3⟩, ⟨3, .withdraw, 10⟩, ⟨4, .redeemN, 6⟩, ⟨5, .redeemN, 15⟩, ⟨6, .redeemC, 16⟩, ⟨7, .withdraw, 20⟩, ⟨8, .invoice, 11⟩, ⟨9, .invoice, 23⟩, ⟨10, .raiseLimit, 4⟩]⟩
theorem batchT044 : Valid hT044 [0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT045 : Panel := ⟨true, true, [⟨0, 4, 6, false⟩, ⟨1, 4, 6, true⟩, ⟨0, 0, 6, true⟩, ⟨1, 2, 6, true⟩, ⟨1, 0, 6, true⟩, ⟨0, 3, 6, false⟩, ⟨2, 1, 6, true⟩]⟩
theorem okT045 : correct pT045 ⟨1, 1, 4, 5, 1, 5, 1⟩ false := by decide
def hT045 : History := ⟨50, sample 8 47 14 20 43 13, [⟨1, .invoice, 13⟩, ⟨2, .redeemC, 3⟩, ⟨3, .convert, 9⟩, ⟨4, .convert, 12⟩, ⟨5, .redeemC, 16⟩, ⟨6, .redeemN, 4⟩, ⟨7, .convert, 6⟩, ⟨8, .withdraw, 8⟩, ⟨9, .redeemN, 10⟩, ⟨10, .invoice, 24⟩, ⟨11, .convert, 16⟩]⟩
theorem batchT045 : Valid hT045 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT046 : Panel := ⟨true, true, [⟨0, 2, 2, false⟩, ⟨4, 1, 5, true⟩, ⟨2, 2, 3, true⟩, ⟨1, 0, 5, true⟩, ⟨6, 0, 2, true⟩, ⟨5, 0, 2, true⟩, ⟨3, 2, 0, true⟩]⟩
theorem okT046 : correct pT046 ⟨1, 1, 6, 4, 4, 6, 4⟩ false := by decide
def hT046 : History := ⟨61, sample 55 52 2 18 97 13, [⟨1, .redeemC, 6⟩, ⟨2, .invoice, 9⟩, ⟨3, .invoice, 11⟩, ⟨4, .withdraw, 11⟩, ⟨5, .convert, 20⟩, ⟨6, .redeemC, 6⟩, ⟨7, .invoice, 22⟩, ⟨8, .withdraw, 20⟩, ⟨9, .convert, 19⟩, ⟨10, .convert, 5⟩, ⟨11, .invoice, 49⟩]⟩
theorem batchT046 : Valid hT046 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT047 : Panel := ⟨true, true, [⟨0, 4, 2, true⟩, ⟨1, 2, 5, false⟩, ⟨2, 5, 1, false⟩, ⟨3, 3, 0, true⟩, ⟨2, 6, 4, true⟩, ⟨0, 0, 1, true⟩, ⟨1, 1, 0, true⟩]⟩
theorem okT047 : correct pT047 ⟨1, 1, 5, 6, 5, 5, 4⟩ true := by decide
def hT047 : History := ⟨59, sample 65 5 33 25 49 11, [⟨1, .withdraw, 10⟩, ⟨2, .redeemC, 17⟩, ⟨3, .withdraw, 24⟩, ⟨4, .invoice, 11⟩, ⟨5, .withdraw, 10⟩, ⟨6, .redeemN, 5⟩, ⟨7, .withdraw, 4⟩, ⟨8, .redeemC, 5⟩, ⟨9, .redeemN, 22⟩, ⟨10, .withdraw, 13⟩, ⟨11, .invoice, 20⟩, ⟨12, .invoice, 17⟩]⟩
theorem batchT047 : Valid hT047 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT048 : Panel := ⟨true, true, [⟨0, 3, 5, true⟩, ⟨0, 0, 2, true⟩, ⟨0, 5, 0, true⟩, ⟨1, 2, 2, true⟩, ⟨3, 1, 0, true⟩, ⟨1, 6, 5, true⟩, ⟨2, 4, 2, true⟩]⟩
theorem okT048 : correct pT048 ⟨1, 1, 4, 6, 3, 7, 3⟩ false := by decide
def hT048 : History := ⟨66, sample 37 31 35 11 52 11, [⟨1, .convert, 4⟩, ⟨2, .invoice, 21⟩, ⟨3, .redeemN, 19⟩, ⟨4, .withdraw, 2⟩, ⟨5, .convert, 20⟩, ⟨6, .withdraw, 19⟩, ⟨7, .redeemC, 6⟩, ⟨8, .withdraw, 13⟩, ⟨9, .withdraw, 3⟩, ⟨10, .redeemN, 8⟩, ⟨11, .invoice, 21⟩, ⟨12, .invoice, 11⟩]⟩
theorem batchT048 : Valid hT048 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT049 : Panel := ⟨true, false, [⟨1, 2, 2, true⟩, ⟨0, 3, 3, true⟩, ⟨1, 5, 2, true⟩, ⟨0, 4, 0, false⟩, ⟨2, 6, 2, true⟩, ⟨4, 1, 3, true⟩, ⟨3, 0, 0, false⟩]⟩
theorem okT049 : correct pT049 ⟨1, 0, 5, 6, 3, 5, 2⟩ false := by decide
def hT049 : History := ⟨28, sample 7 53 42 32 27 7, [⟨1, .redeemN, 8⟩, ⟨2, .convert, 21⟩, ⟨3, .redeemC, 15⟩, ⟨4, .convert, 13⟩, ⟨5, .redeemN, 23⟩, ⟨6, .redeemN, 8⟩, ⟨7, .invoice, 21⟩, ⟨8, .redeemC, 12⟩, ⟨9, .convert, 19⟩]⟩
theorem batchT049 : Valid hT049 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT050 : Panel := ⟨true, true, [⟨0, 4, 1, false⟩, ⟨0, 1, 4, true⟩, ⟨3, 6, 1, true⟩, ⟨2, 2, 1, false⟩, ⟨1, 0, 0, true⟩, ⟨2, 3, 1, false⟩, ⟨1, 5, 1, true⟩]⟩
theorem okT050 : correct pT050 ⟨1, 1, 5, 6, 3, 4, 3⟩ false := by decide
def hT050 : History := ⟨19, sample 33 16 59 3 5 14, [⟨1, .convert, 16⟩, ⟨2, .redeemN, 4⟩, ⟨3, .withdraw, 16⟩, ⟨4, .redeemN, 2⟩, ⟨5, .redeemN, 24⟩, ⟨6, .redeemN, 3⟩, ⟨7, .redeemN, 18⟩, ⟨8, .redeemN, 2⟩, ⟨9, .redeemN, 60⟩]⟩
theorem batchT050 : Valid hT050 [0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT051 : Panel := ⟨true, false, [⟨3, 3, 1, false⟩, ⟨2, 5, 4, true⟩, ⟨5, 2, 2, true⟩, ⟨6, 0, 0, true⟩, ⟨4, 4, 6, true⟩, ⟨0, 1, 5, true⟩, ⟨1, 6, 4, true⟩]⟩
theorem okT051 : correct pT051 ⟨1, 0, 6, 6, 6, 6, 5⟩ false := by decide
def hT051 : History := ⟨44, sample 25 21 14 26 40 4, [⟨1, .invoice, 14⟩, ⟨2, .withdraw, 2⟩, ⟨3, .redeemC, 19⟩, ⟨4, .redeemN, 9⟩, ⟨5, .withdraw, 3⟩, ⟨6, .invoice, 7⟩, ⟨7, .invoice, 17⟩, ⟨8, .redeemC, 6⟩, ⟨9, .convert, 18⟩, ⟨10, .withdraw, 13⟩]⟩
theorem batchT051 : Valid hT051 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT052 : Panel := ⟨true, true, [⟨1, 2, 1, true⟩, ⟨4, 2, 4, true⟩, ⟨5, 0, 2, true⟩, ⟨6, 4, 2, true⟩, ⟨0, 3, 1, false⟩, ⟨2, 1, 4, true⟩, ⟨3, 0, 2, true⟩]⟩
theorem okT052 : correct pT052 ⟨1, 1, 6, 5, 3, 6, 3⟩ false := by decide
def hT052 : History := ⟨14, sample 8 83 38 32 13 7, [⟨1, .invoice, 6⟩, ⟨2, .redeemN, 3⟩, ⟨3, .convert, 15⟩, ⟨4, .redeemN, 16⟩, ⟨5, .convert, 2⟩, ⟨6, .redeemC, 24⟩, ⟨7, .convert, 21⟩, ⟨8, .convert, 19⟩, ⟨9, .convert, 24⟩, ⟨1, .redeemN, 19⟩]⟩
theorem batchT052 : Valid hT052 [0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT053 : Panel := ⟨true, true, [⟨4, 2, 4, false⟩, ⟨2, 3, 6, true⟩, ⟨3, 6, 5, false⟩, ⟨1, 5, 4, true⟩, ⟨6, 1, 1, true⟩, ⟨0, 4, 0, true⟩, ⟨5, 0, 4, true⟩]⟩
theorem okT053 : correct pT053 ⟨1, 1, 6, 6, 5, 5, 4⟩ true := by decide
def hT053 : History := ⟨45, sample 8 41 53 32 33 15, [⟨1, .redeemC, 18⟩, ⟨2, .redeemN, 12⟩, ⟨3, .redeemN, 19⟩, ⟨4, .convert, 21⟩, ⟨5, .convert, 9⟩, ⟨6, .convert, 11⟩, ⟨7, .redeemC, 7⟩, ⟨8, .invoice, 4⟩, ⟨9, .redeemN, 18⟩, ⟨10, .invoice, 21⟩, ⟨11, .redeemN, 2⟩]⟩
theorem batchT053 : Valid hT053 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT054 : Panel := ⟨false, true, [⟨4, 3, 1, true⟩, ⟨3, 1, 4, true⟩, ⟨5, 5, 0, true⟩, ⟨2, 6, 5, true⟩, ⟨6, 2, 4, false⟩, ⟨1, 4, 5, true⟩, ⟨0, 0, 0, true⟩]⟩
theorem okT054 : correct pT054 ⟨0, 1, 6, 6, 4, 6, 4⟩ false := by decide
def hT054 : History := ⟨53, sample 4 35 47 53 43 12, [⟨1, .convert, 15⟩, ⟨2, .redeemN, 18⟩, ⟨3, .redeemC, 11⟩, ⟨4, .convert, 20⟩, ⟨5, .invoice, 22⟩, ⟨6, .redeemC, 17⟩, ⟨7, .redeemN, 10⟩, ⟨8, .invoice, 17⟩, ⟨9, .redeemC, 14⟩, ⟨10, .redeemC, 7⟩, ⟨11, .raiseLimit, 4⟩]⟩
theorem batchT054 : Valid hT054 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT055 : Panel := ⟨true, true, [⟨3, 2, 2, true⟩, ⟨2, 4, 2, true⟩, ⟨4, 3, 4, false⟩, ⟨5, 6, 4, true⟩, ⟨6, 1, 0, true⟩, ⟨1, 0, 4, true⟩, ⟨0, 5, 2, true⟩]⟩
theorem okT055 : correct pT055 ⟨1, 1, 6, 6, 3, 6, 3⟩ false := by decide
def hT055 : History := ⟨54, sample 57 43 43 8 47 3, [⟨1, .withdraw, 16⟩, ⟨2, .invoice, 22⟩, ⟨3, .invoice, 4⟩, ⟨4, .withdraw, 14⟩, ⟨5, .convert, 10⟩, ⟨6, .redeemN, 13⟩, ⟨7, .convert, 20⟩, ⟨8, .invoice, 19⟩, ⟨9, .convert, 13⟩, ⟨10, .withdraw, 23⟩, ⟨11, .redeemN, 24⟩, ⟨12, .redeemC, 2⟩]⟩
theorem batchT055 : Valid hT055 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT056 : Panel := ⟨true, true, [⟨3, 3, 1, true⟩, ⟨1, 1, 4, true⟩, ⟨0, 0, 4, true⟩, ⟨0, 2, 6, false⟩, ⟨2, 1, 2, false⟩, ⟨4, 2, 6, true⟩, ⟨1, 0, 1, true⟩]⟩
theorem okT056 : correct pT056 ⟨1, 1, 5, 5, 4, 5, 3⟩ true := by decide
def hT056 : History := ⟨21, sample 45 29 18 52 40 1, [⟨1, .convert, 8⟩, ⟨2, .redeemC, 13⟩, ⟨3, .redeemN, 7⟩, ⟨4, .withdraw, 22⟩, ⟨5, .redeemN, 10⟩, ⟨6, .redeemC, 24⟩, ⟨7, .invoice, 16⟩, ⟨8, .withdraw, 9⟩, ⟨9, .redeemC, 7⟩, ⟨10, .convert, 10⟩, ⟨11, .withdraw, 9⟩, ⟨12, .invoice, 21⟩]⟩
theorem batchT056 : Valid hT056 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT057 : Panel := ⟨true, true, [⟨1, 1, 1, false⟩, ⟨3, 0, 2, true⟩, ⟨0, 3, 2, true⟩, ⟨2, 4, 2, true⟩, ⟨2, 2, 2, true⟩, ⟨3, 3, 2, true⟩, ⟨0, 0, 2, true⟩]⟩
theorem okT057 : correct pT057 ⟨1, 1, 5, 5, 2, 6, 1⟩ false := by decide
def hT057 : History := ⟨20, sample 11 25 6 65 20 2, [⟨1, .redeemC, 13⟩, ⟨2, .invoice, 16⟩, ⟨3, .redeemC, 15⟩, ⟨4, .withdraw, 9⟩, ⟨5, .convert, 5⟩, ⟨6, .invoice, 2⟩, ⟨7, .redeemC, 7⟩, ⟨8, .redeemC, 22⟩, ⟨9, .convert, 20⟩]⟩
theorem batchT057 : Valid hT057 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT058 : Panel := ⟨true, true, [⟨0, 2, 4, true⟩, ⟨2, 3, 4, true⟩, ⟨1, 0, 4, true⟩, ⟨0, 4, 5, false⟩, ⟨2, 1, 4, true⟩, ⟨3, 1, 4, true⟩, ⟨3, 0, 0, false⟩]⟩
theorem okT058 : correct pT058 ⟨1, 1, 5, 5, 3, 5, 1⟩ false := by decide
def hT058 : History := ⟨35, sample 29 11 43 15 21 6, [⟨1, .convert, 10⟩, ⟨2, .invoice, 9⟩, ⟨3, .withdraw, 13⟩, ⟨4, .withdraw, 12⟩, ⟨5, .redeemC, 10⟩, ⟨6, .redeemN, 15⟩, ⟨7, .redeemN, 14⟩, ⟨8, .redeemN, 10⟩, ⟨9, .invoice, 13⟩]⟩
theorem batchT058 : Valid hT058 [0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT059 : Panel := ⟨true, false, [⟨3, 0, 3, true⟩, ⟨2, 4, 0, true⟩, ⟨6, 0, 5, true⟩, ⟨0, 2, 3, true⟩, ⟨5, 4, 0, false⟩, ⟨1, 1, 4, true⟩, ⟨4, 3, 4, true⟩]⟩
theorem okT059 : correct pT059 ⟨1, 0, 6, 5, 4, 6, 4⟩ false := by decide
def hT059 : History := ⟨40, sample 17 42 42 62 21 15, [⟨1, .redeemC, 14⟩, ⟨2, .convert, 23⟩, ⟨3, .invoice, 20⟩, ⟨4, .withdraw, 6⟩, ⟨5, .redeemN, 21⟩, ⟨6, .redeemC, 19⟩, ⟨7, .convert, 14⟩, ⟨8, .redeemN, 13⟩, ⟨9, .withdraw, 6⟩, ⟨10, .redeemC, 23⟩]⟩
theorem batchT059 : Valid hT059 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT060 : Panel := ⟨true, true, [⟨0, 0, 0, false⟩, ⟨5, 1, 1, true⟩, ⟨6, 4, 2, true⟩, ⟨2, 6, 2, true⟩, ⟨1, 5, 1, true⟩, ⟨4, 2, 1, true⟩, ⟨3, 3, 1, true⟩]⟩
theorem okT060 : correct pT060 ⟨1, 1, 6, 6, 3, 6, 2⟩ false := by decide
def hT060 : History := ⟨34, sample 14 76 4 18 24 12, [⟨1, .redeemC, 6⟩, ⟨2, .redeemC, 11⟩, ⟨3, .withdraw, 14⟩, ⟨4, .redeemN, 4⟩, ⟨5, .convert, 24⟩, ⟨6, .invoice, 2⟩, ⟨7, .convert, 21⟩, ⟨8, .invoice, 17⟩, ⟨9, .convert, 18⟩, ⟨10, .redeemN, 5⟩]⟩
theorem batchT060 : Valid hT060 [0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT061 : Panel := ⟨true, true, [⟨6, 4, 4, true⟩, ⟨4, 1, 1, true⟩, ⟨2, 6, 2, true⟩, ⟨1, 0, 3, true⟩, ⟨3, 3, 5, true⟩, ⟨5, 5, 6, false⟩, ⟨0, 2, 1, true⟩]⟩
theorem okT061 : correct pT061 ⟨1, 1, 6, 6, 6, 6, 5⟩ true := by decide
def hT061 : History := ⟨29, sample 58 27 1 35 16 15, [⟨1, .withdraw, 11⟩, ⟨2, .redeemC, 9⟩, ⟨3, .convert, 3⟩, ⟨4, .withdraw, 21⟩, ⟨5, .withdraw, 13⟩, ⟨6, .withdraw, 3⟩, ⟨7, .redeemC, 6⟩, ⟨8, .convert, 16⟩, ⟨9, .invoice, 14⟩, ⟨10, .withdraw, 4⟩, ⟨11, .redeemC, 14⟩]⟩
theorem batchT061 : Valid hT061 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT062 : Panel := ⟨true, true, [⟨2, 1, 6, false⟩, ⟨1, 3, 6, true⟩, ⟨4, 5, 6, true⟩, ⟨6, 6, 6, true⟩, ⟨5, 4, 6, true⟩, ⟨3, 0, 6, false⟩, ⟨0, 2, 6, false⟩]⟩
theorem okT062 : correct pT062 ⟨1, 1, 6, 6, 1, 4, 1⟩ false := by decide
def hT062 : History := ⟨17, sample 58 50 32 1 21 2, [⟨1, .convert, 6⟩, ⟨2, .withdraw, 24⟩, ⟨3, .convert, 16⟩, ⟨4, .withdraw, 8⟩, ⟨5, .invoice, 4⟩, ⟨6, .convert, 4⟩, ⟨7, .withdraw, 18⟩, ⟨8, .redeemN, 23⟩, ⟨9, .invoice, 10⟩, ⟨10, .convert, 17⟩, ⟨1, .redeemN, 5⟩]⟩
theorem batchT062 : Valid hT062 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT063 : Panel := ⟨false, true, [⟨6, 3, 2, true⟩, ⟨0, 4, 1, true⟩, ⟨2, 6, 4, true⟩, ⟨5, 2, 1, false⟩, ⟨3, 0, 1, true⟩, ⟨1, 5, 6, false⟩, ⟨4, 1, 1, true⟩]⟩
theorem okT063 : correct pT063 ⟨0, 1, 6, 6, 4, 5, 3⟩ false := by decide
def hT063 : History := ⟨51, sample 78 27 39 42 39 9, [⟨1, .invoice, 15⟩, ⟨2, .withdraw, 20⟩, ⟨3, .redeemN, 15⟩, ⟨4, .withdraw, 24⟩, ⟨5, .convert, 21⟩, ⟨6, .invoice, 22⟩, ⟨7, .redeemC, 23⟩, ⟨8, .withdraw, 17⟩, ⟨9, .redeemC, 3⟩, ⟨10, .redeemN, 21⟩, ⟨11, .redeemC, 9⟩, ⟨12, .withdraw, 15⟩]⟩
theorem batchT063 : Valid hT063 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT064 : Panel := ⟨true, true, [⟨1, 0, 2, true⟩, ⟨2, 2, 0, false⟩, ⟨0, 1, 2, true⟩, ⟨1, 1, 4, true⟩, ⟨3, 0, 2, true⟩, ⟨2, 2, 0, true⟩, ⟨0, 3, 2, true⟩]⟩
theorem okT064 : correct pT064 ⟨1, 1, 5, 5, 3, 6, 3⟩ false := by decide
def hT064 : History := ⟨32, sample 57 40 35 33 32 1, [⟨1, .convert, 9⟩, ⟨2, .redeemN, 23⟩, ⟨3, .withdraw, 12⟩, ⟨4, .convert, 6⟩, ⟨5, .convert, 21⟩, ⟨6, .invoice, 24⟩, ⟨7, .redeemC, 11⟩, ⟨8, .withdraw, 19⟩, ⟨9, .withdraw, 14⟩, ⟨10, .withdraw, 11⟩, ⟨11, .redeemN, 9⟩, ⟨12, .raiseLimit, 4⟩]⟩
theorem batchT064 : Valid hT064 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide


#print axioms okT001
#print axioms batchT001
#print axioms okT002
#print axioms batchT002
#print axioms okT003
#print axioms batchT003
#print axioms okT004
#print axioms batchT004
#print axioms okT005
#print axioms batchT005
#print axioms okT006
#print axioms batchT006
#print axioms okT007
#print axioms batchT007
#print axioms okT008
#print axioms batchT008
#print axioms okT009
#print axioms batchT009
#print axioms okT010
#print axioms batchT010
#print axioms okT011
#print axioms batchT011
#print axioms okT012
#print axioms batchT012
#print axioms okT013
#print axioms batchT013
#print axioms okT014
#print axioms batchT014
#print axioms okT015
#print axioms batchT015
#print axioms okT016
#print axioms batchT016
#print axioms okT017
#print axioms batchT017
#print axioms okT018
#print axioms batchT018
#print axioms okT019
#print axioms batchT019
#print axioms okT020
#print axioms batchT020
#print axioms okT021
#print axioms batchT021
#print axioms okT022
#print axioms batchT022
#print axioms okT023
#print axioms batchT023
#print axioms okT024
#print axioms batchT024
#print axioms okT025
#print axioms batchT025
#print axioms okT026
#print axioms batchT026
#print axioms okT027
#print axioms batchT027
#print axioms okT028
#print axioms batchT028
#print axioms okT029
#print axioms batchT029
#print axioms okT030
#print axioms batchT030
#print axioms okT031
#print axioms batchT031
#print axioms okT032
#print axioms batchT032
#print axioms okT033
#print axioms batchT033
#print axioms okT034
#print axioms batchT034
#print axioms okT035
#print axioms batchT035
#print axioms okT036
#print axioms batchT036
#print axioms okT037
#print axioms batchT037
#print axioms okT038
#print axioms batchT038
#print axioms okT039
#print axioms batchT039
#print axioms okT040
#print axioms batchT040
#print axioms okT041
#print axioms batchT041
#print axioms okT042
#print axioms batchT042
#print axioms okT043
#print axioms batchT043
#print axioms okT044
#print axioms batchT044
#print axioms okT045
#print axioms batchT045
#print axioms okT046
#print axioms batchT046
#print axioms okT047
#print axioms batchT047
#print axioms okT048
#print axioms batchT048
#print axioms okT049
#print axioms batchT049
#print axioms okT050
#print axioms batchT050
#print axioms okT051
#print axioms batchT051
#print axioms okT052
#print axioms batchT052
#print axioms okT053
#print axioms batchT053
#print axioms okT054
#print axioms batchT054
#print axioms okT055
#print axioms batchT055
#print axioms okT056
#print axioms batchT056
#print axioms okT057
#print axioms batchT057
#print axioms okT058
#print axioms batchT058
#print axioms okT059
#print axioms batchT059
#print axioms okT060
#print axioms batchT060
#print axioms okT061
#print axioms batchT061
#print axioms okT062
#print axioms batchT062
#print axioms okT063
#print axioms batchT063
#print axioms okT064
#print axioms batchT064
