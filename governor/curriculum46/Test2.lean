import Trace
import Panel
open SSGI.Curriculum
set_option autoImplicit false
set_option maxHeartbeats 2000000

open SSGI SSGI.Search SSGI.Learn

def pT065 : Panel := ⟨true, true, [⟨2, 0, 6, false⟩, ⟨1, 0, 5, true⟩, ⟨2, 0, 5, true⟩, ⟨3, 2, 5, true⟩, ⟨0, 1, 5, true⟩, ⟨0, 2, 4, false⟩, ⟨0, 2, 6, false⟩]⟩
theorem okT065 : correct pT065 ⟨1, 1, 4, 4, 3, 4, 1⟩ false := by decide
def hT065 : History := ⟨47, sample 52 11 41 7 37 7, [⟨1, .withdraw, 6⟩, ⟨2, .invoice, 4⟩, ⟨3, .redeemN, 24⟩, ⟨4, .withdraw, 24⟩, ⟨5, .withdraw, 15⟩, ⟨6, .invoice, 13⟩, ⟨7, .convert, 10⟩, ⟨8, .redeemN, 13⟩, ⟨9, .invoice, 16⟩]⟩
theorem batchT065 : Valid hT065 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT066 : Panel := ⟨true, true, [⟨5, 2, 1, true⟩, ⟨2, 3, 3, false⟩, ⟨1, 1, 5, true⟩, ⟨6, 0, 0, true⟩, ⟨3, 4, 4, true⟩, ⟨4, 6, 1, true⟩, ⟨0, 5, 2, false⟩]⟩
theorem okT066 : correct pT066 ⟨1, 1, 6, 6, 6, 5, 4⟩ true := by decide
def hT066 : History := ⟨32, sample 20 10 29 22 51 6, [⟨1, .withdraw, 11⟩, ⟨2, .convert, 3⟩, ⟨3, .invoice, 8⟩, ⟨4, .invoice, 16⟩, ⟨5, .redeemN, 4⟩, ⟨6, .withdraw, 7⟩, ⟨7, .redeemN, 19⟩, ⟨8, .redeemC, 5⟩, ⟨9, .invoice, 27⟩]⟩
theorem batchT066 : Valid hT066 [0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT067 : Panel := ⟨true, true, [⟨2, 1, 3, true⟩, ⟨0, 0, 5, true⟩, ⟨3, 2, 4, false⟩, ⟨1, 0, 0, true⟩, ⟨6, 2, 2, true⟩, ⟨4, 3, 1, true⟩, ⟨5, 1, 6, false⟩]⟩
theorem okT067 : correct pT067 ⟨1, 1, 6, 5, 7, 5, 5⟩ true := by decide
def hT067 : History := ⟨28, sample 12 28 30 26 26 3, [⟨1, .invoice, 20⟩, ⟨2, .withdraw, 3⟩, ⟨3, .redeemC, 5⟩, ⟨4, .redeemN, 9⟩, ⟨5, .redeemC, 16⟩, ⟨6, .redeemC, 5⟩, ⟨7, .invoice, 2⟩, ⟨8, .convert, 20⟩, ⟨9, .redeemN, 19⟩, ⟨10, .withdraw, 6⟩]⟩
theorem batchT067 : Valid hT067 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT068 : Panel := ⟨true, true, [⟨4, 0, 5, false⟩, ⟨2, 1, 2, true⟩, ⟨0, 0, 4, false⟩, ⟨0, 0, 2, true⟩, ⟨1, 1, 6, false⟩, ⟨0, 2, 1, true⟩, ⟨3, 1, 0, true⟩]⟩
theorem okT068 : correct pT068 ⟨1, 1, 4, 4, 6, 4, 3⟩ false := by decide
def hT068 : History := ⟨26, sample 33 54 34 27 15 13, [⟨1, .convert, 18⟩, ⟨2, .withdraw, 11⟩, ⟨3, .convert, 12⟩, ⟨4, .redeemC, 19⟩, ⟨5, .redeemC, 8⟩, ⟨6, .convert, 24⟩, ⟨7, .redeemN, 20⟩, ⟨8, .redeemN, 14⟩, ⟨9, .invoice, 9⟩, ⟨10, .withdraw, 23⟩]⟩
theorem batchT068 : Valid hT068 [0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT069 : Panel := ⟨true, true, [⟨0, 2, 1, true⟩, ⟨1, 0, 1, true⟩, ⟨0, 0, 1, true⟩, ⟨0, 0, 1, true⟩, ⟨1, 2, 1, false⟩, ⟨2, 1, 1, true⟩, ⟨1, 1, 1, true⟩]⟩
theorem okT069 : correct pT069 ⟨1, 1, 4, 4, 1, 6, 1⟩ false := by decide
def hT069 : History := ⟨62, sample 1 62 14 10 65 4, [⟨1, .invoice, 6⟩, ⟨2, .convert, 17⟩, ⟨3, .convert, 15⟩, ⟨4, .invoice, 19⟩, ⟨5, .redeemC, 9⟩, ⟨6, .invoice, 15⟩, ⟨7, .redeemN, 12⟩, ⟨8, .invoice, 14⟩, ⟨9, .convert, 3⟩, ⟨10, .convert, 24⟩, ⟨11, .invoice, 4⟩]⟩
theorem batchT069 : Valid hT069 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT070 : Panel := ⟨true, true, [⟨0, 1, 0, true⟩, ⟨3, 1, 2, true⟩, ⟨2, 0, 4, false⟩, ⟨4, 1, 3, false⟩, ⟨1, 0, 1, true⟩, ⟨6, 2, 6, false⟩, ⟨5, 0, 0, true⟩]⟩
theorem okT070 : correct pT070 ⟨1, 1, 6, 4, 6, 4, 3⟩ false := by decide
def hT070 : History := ⟨33, sample 21 43 46 22 21 7, [⟨1, .redeemC, 20⟩, ⟨2, .redeemN, 20⟩, ⟨3, .redeemN, 5⟩, ⟨4, .withdraw, 19⟩, ⟨5, .redeemN, 10⟩, ⟨6, .invoice, 9⟩, ⟨7, .redeemN, 11⟩, ⟨8, .convert, 15⟩, ⟨9, .convert, 12⟩, ⟨10, .convert, 15⟩, ⟨11, .redeemC, 23⟩]⟩
theorem batchT070 : Valid hT070 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT071 : Panel := ⟨true, false, [⟨4, 3, 3, true⟩, ⟨1, 3, 6, true⟩, ⟨5, 2, 5, false⟩, ⟨3, 0, 0, true⟩, ⟨0, 1, 0, true⟩, ⟨6, 1, 0, true⟩, ⟨2, 0, 6, true⟩]⟩
theorem okT071 : correct pT071 ⟨1, 0, 6, 5, 4, 6, 3⟩ false := by decide
def hT071 : History := ⟨91, sample 51 22 14 19 87 3, [⟨1, .invoice, 6⟩, ⟨2, .invoice, 20⟩, ⟨3, .invoice, 13⟩, ⟨4, .invoice, 16⟩, ⟨5, .withdraw, 18⟩, ⟨6, .convert, 15⟩, ⟨7, .redeemC, 14⟩, ⟨8, .invoice, 16⟩, ⟨9, .withdraw, 11⟩, ⟨10, .withdraw, 19⟩, ⟨11, .redeemN, 6⟩, ⟨12, .invoice, 10⟩]⟩
theorem batchT071 : Valid hT071 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT072 : Panel := ⟨true, true, [⟨0, 0, 2, true⟩, ⟨3, 2, 3, false⟩, ⟨4, 0, 6, true⟩, ⟨5, 1, 5, true⟩, ⟨2, 0, 2, true⟩, ⟨6, 2, 0, true⟩, ⟨1, 2, 2, true⟩]⟩
theorem okT072 : correct pT072 ⟨1, 1, 6, 4, 5, 6, 4⟩ false := by decide
def hT072 : History := ⟨23, sample 22 45 43 19 17 7, [⟨1, .withdraw, 3⟩, ⟨2, .redeemN, 12⟩, ⟨3, .convert, 15⟩, ⟨4, .redeemC, 12⟩, ⟨5, .withdraw, 17⟩, ⟨6, .redeemN, 7⟩, ⟨7, .convert, 5⟩, ⟨8, .invoice, 6⟩, ⟨9, .invoice, 6⟩, ⟨10, .convert, 15⟩, ⟨11, .convert, 2⟩, ⟨1, .redeemN, 23⟩]⟩
theorem batchT072 : Valid hT072 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT073 : Panel := ⟨true, false, [⟨0, 2, 4, true⟩, ⟨2, 3, 0, true⟩, ⟨2, 0, 3, true⟩, ⟨3, 5, 0, false⟩, ⟨1, 4, 5, true⟩, ⟨0, 1, 6, true⟩, ⟨1, 6, 5, true⟩]⟩
theorem okT073 : correct pT073 ⟨1, 0, 5, 6, 5, 6, 5⟩ false := by decide
def hT073 : History := ⟨42, sample 24 57 38 12 39 8, [⟨1, .redeemC, 11⟩, ⟨2, .redeemN, 18⟩, ⟨3, .redeemN, 12⟩, ⟨4, .withdraw, 20⟩, ⟨5, .convert, 12⟩, ⟨6, .invoice, 16⟩, ⟨7, .convert, 17⟩, ⟨8, .convert, 22⟩, ⟨9, .invoice, 18⟩]⟩
theorem batchT073 : Valid hT073 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT074 : Panel := ⟨true, true, [⟨6, 0, 3, true⟩, ⟨0, 3, 6, true⟩, ⟨3, 2, 2, false⟩, ⟨2, 0, 6, true⟩, ⟨1, 3, 3, true⟩, ⟨4, 2, 6, false⟩, ⟨5, 1, 3, true⟩]⟩
theorem okT074 : correct pT074 ⟨1, 1, 6, 5, 3, 5, 2⟩ false := by decide
def hT074 : History := ⟨60, sample 16 18 8 10 57 1, [⟨1, .invoice, 12⟩, ⟨2, .invoice, 6⟩, ⟨3, .withdraw, 13⟩, ⟨4, .invoice, 14⟩, ⟨5, .convert, 2⟩, ⟨6, .convert, 12⟩, ⟨7, .redeemN, 3⟩, ⟨8, .redeemC, 4⟩, ⟨9, .raiseLimit, 4⟩]⟩
theorem batchT074 : Valid hT074 [0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT075 : Panel := ⟨true, true, [⟨3, 1, 2, true⟩, ⟨0, 3, 5, true⟩, ⟨6, 5, 6, true⟩, ⟨4, 0, 0, true⟩, ⟨1, 2, 1, true⟩, ⟨2, 6, 3, false⟩, ⟨5, 4, 4, true⟩]⟩
theorem okT075 : correct pT075 ⟨1, 1, 6, 6, 7, 6, 6⟩ true := by decide
def hT075 : History := ⟨8, sample 39 3 35 54 5 4, [⟨1, .redeemN, 21⟩, ⟨2, .redeemC, 12⟩, ⟨3, .redeemN, 7⟩, ⟨4, .redeemC, 4⟩, ⟨5, .invoice, 2⟩, ⟨6, .withdraw, 16⟩, ⟨7, .redeemC, 3⟩, ⟨8, .redeemC, 17⟩, ⟨9, .redeemC, 17⟩, ⟨10, .withdraw, 16⟩]⟩
theorem batchT075 : Valid hT075 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT076 : Panel := ⟨true, true, [⟨4, 6, 3, true⟩, ⟨1, 2, 1, true⟩, ⟨0, 0, 3, true⟩, ⟨2, 3, 3, false⟩, ⟨0, 4, 6, true⟩, ⟨4, 1, 3, true⟩, ⟨3, 5, 5, true⟩]⟩
theorem okT076 : correct pT076 ⟨1, 1, 5, 6, 4, 6, 4⟩ true := by decide
def hT076 : History := ⟨13, sample 53 21 3 37 5 13, [⟨1, .redeemC, 3⟩, ⟨2, .redeemN, 3⟩, ⟨3, .withdraw, 23⟩, ⟨4, .redeemC, 18⟩, ⟨5, .redeemC, 6⟩, ⟨6, .withdraw, 22⟩, ⟨7, .redeemC, 8⟩, ⟨8, .convert, 7⟩, ⟨9, .redeemC, 2⟩, ⟨10, .invoice, 1⟩]⟩
theorem batchT076 : Valid hT076 [0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT077 : Panel := ⟨true, true, [⟨1, 1, 0, true⟩, ⟨2, 3, 4, false⟩, ⟨0, 0, 4, true⟩, ⟨3, 0, 4, true⟩, ⟨6, 2, 1, true⟩, ⟨5, 2, 1, false⟩, ⟨4, 3, 0, true⟩]⟩
theorem okT077 : correct pT077 ⟨1, 1, 6, 5, 3, 5, 3⟩ false := by decide
def hT077 : History := ⟨21, sample 22 4 65 29 15 7, [⟨1, .withdraw, 14⟩, ⟨2, .invoice, 4⟩, ⟨3, .redeemN, 5⟩, ⟨4, .redeemN, 17⟩, ⟨5, .redeemN, 18⟩, ⟨6, .redeemN, 8⟩, ⟨7, .withdraw, 2⟩, ⟨8, .redeemC, 17⟩, ⟨9, .redeemC, 8⟩, ⟨10, .invoice, 3⟩, ⟨11, .redeemN, 14⟩]⟩
theorem batchT077 : Valid hT077 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT078 : Panel := ⟨true, true, [⟨2, 2, 0, true⟩, ⟨3, 0, 6, false⟩, ⟨1, 0, 0, true⟩, ⟨2, 2, 6, false⟩, ⟨0, 3, 0, true⟩, ⟨0, 1, 0, true⟩, ⟨3, 1, 0, true⟩]⟩
theorem okT078 : correct pT078 ⟨1, 1, 5, 5, 2, 5, 1⟩ false := by decide
def hT078 : History := ⟨27, sample 21 65 25 17 14 9, [⟨1, .withdraw, 16⟩, ⟨2, .redeemC, 3⟩, ⟨3, .redeemC, 12⟩, ⟨4, .redeemN, 10⟩, ⟨5, .invoice, 8⟩, ⟨6, .convert, 20⟩, ⟨7, .invoice, 3⟩, ⟨8, .convert, 24⟩, ⟨9, .convert, 17⟩, ⟨10, .redeemN, 12⟩, ⟨11, .convert, 5⟩]⟩
theorem batchT078 : Valid hT078 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT079 : Panel := ⟨true, false, [⟨1, 2, 4, true⟩, ⟨2, 3, 2, true⟩, ⟨5, 0, 5, true⟩, ⟨4, 2, 3, true⟩, ⟨6, 1, 0, true⟩, ⟨3, 3, 6, false⟩, ⟨0, 0, 4, false⟩]⟩
theorem okT079 : correct pT079 ⟨1, 0, 6, 5, 6, 5, 5⟩ false := by decide
def hT079 : History := ⟨57, sample 4 52 3 62 49 7, [⟨1, .redeemC, 15⟩, ⟨2, .invoice, 13⟩, ⟨3, .invoice, 12⟩, ⟨4, .redeemC, 12⟩, ⟨5, .redeemC, 9⟩, ⟨6, .convert, 3⟩, ⟨7, .redeemC, 17⟩, ⟨8, .convert, 21⟩, ⟨9, .redeemC, 2⟩, ⟨10, .convert, 17⟩, ⟨11, .convert, 5⟩, ⟨12, .invoice, 20⟩]⟩
theorem batchT079 : Valid hT079 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT080 : Panel := ⟨true, true, [⟨2, 1, 2, false⟩, ⟨1, 1, 1, true⟩, ⟨3, 0, 0, true⟩, ⟨0, 0, 6, true⟩, ⟨5, 0, 4, true⟩, ⟨4, 1, 2, true⟩, ⟨6, 2, 3, true⟩]⟩
theorem okT080 : correct pT080 ⟨1, 1, 6, 4, 6, 6, 6⟩ false := by decide
def hT080 : History := ⟨37, sample 16 37 28 60 27 10, [⟨1, .withdraw, 4⟩, ⟨2, .redeemC, 17⟩, ⟨3, .redeemN, 24⟩, ⟨4, .redeemC, 16⟩, ⟨5, .convert, 22⟩, ⟨6, .redeemC, 13⟩, ⟨7, .withdraw, 4⟩, ⟨8, .redeemC, 6⟩, ⟨9, .convert, 7⟩, ⟨10, .invoice, 20⟩, ⟨11, .redeemN, 2⟩, ⟨12, .redeemN, 29⟩]⟩
theorem batchT080 : Valid hT080 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT081 : Panel := ⟨true, true, [⟨3, 5, 4, true⟩, ⟨0, 3, 2, true⟩, ⟨2, 6, 1, true⟩, ⟨3, 1, 6, true⟩, ⟨0, 0, 0, true⟩, ⟨1, 2, 3, true⟩, ⟨2, 4, 6, false⟩]⟩
theorem okT081 : correct pT081 ⟨1, 1, 5, 6, 6, 6, 6⟩ true := by decide
def hT081 : History := ⟨8, sample 33 1 42 15 6 3, [⟨1, .redeemN, 18⟩, ⟨2, .invoice, 3⟩, ⟨3, .redeemC, 8⟩, ⟨4, .withdraw, 15⟩, ⟨5, .withdraw, 13⟩, ⟨6, .redeemC, 3⟩, ⟨7, .redeemN, 9⟩, ⟨8, .redeemN, 13⟩, ⟨9, .invoice, 2⟩]⟩
theorem batchT081 : Valid hT081 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT082 : Panel := ⟨true, false, [⟨3, 5, 5, true⟩, ⟨1, 2, 0, true⟩, ⟨2, 6, 0, true⟩, ⟨5, 3, 3, true⟩, ⟨4, 4, 6, true⟩, ⟨0, 1, 3, true⟩, ⟨6, 0, 2, true⟩]⟩
theorem okT082 : correct pT082 ⟨1, 0, 6, 6, 5, 7, 5⟩ false := by decide
def hT082 : History := ⟨33, sample 9 41 15 67 16 11, [⟨1, .redeemN, 11⟩, ⟨2, .redeemC, 22⟩, ⟨3, .invoice, 15⟩, ⟨4, .convert, 2⟩, ⟨5, .withdraw, 7⟩, ⟨6, .convert, 23⟩, ⟨7, .convert, 11⟩, ⟨8, .redeemC, 24⟩, ⟨1, .redeemC, 18⟩]⟩
theorem batchT082 : Valid hT082 [0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT083 : Panel := ⟨true, true, [⟨0, 2, 2, true⟩, ⟨2, 5, 4, false⟩, ⟨2, 3, 4, true⟩, ⟨1, 4, 1, true⟩, ⟨0, 6, 2, true⟩, ⟨1, 1, 4, true⟩, ⟨3, 0, 4, true⟩]⟩
theorem okT083 : correct pT083 ⟨1, 1, 5, 6, 3, 6, 3⟩ false := by decide
def hT083 : History := ⟨12, sample 53 21 46 28 2 12, [⟨1, .redeemC, 16⟩, ⟨2, .redeemN, 19⟩, ⟨3, .redeemN, 5⟩, ⟨4, .withdraw, 16⟩, ⟨5, .convert, 18⟩, ⟨6, .redeemN, 22⟩, ⟨7, .redeemC, 2⟩, ⟨8, .withdraw, 16⟩, ⟨9, .withdraw, 13⟩, ⟨10, .redeemC, 8⟩]⟩
theorem batchT083 : Valid hT083 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT084 : Panel := ⟨true, false, [⟨0, 6, 5, true⟩, ⟨1, 0, 3, false⟩, ⟨5, 1, 5, true⟩, ⟨2, 3, 0, true⟩, ⟨6, 2, 5, true⟩, ⟨4, 5, 5, true⟩, ⟨3, 4, 6, false⟩]⟩
theorem okT084 : correct pT084 ⟨1, 0, 6, 6, 4, 5, 2⟩ false := by decide
def hT084 : History := ⟨23, sample 47 12 42 11 11 12, [⟨1, .convert, 4⟩, ⟨2, .redeemC, 4⟩, ⟨3, .convert, 3⟩, ⟨4, .convert, 2⟩, ⟨5, .withdraw, 17⟩, ⟨6, .withdraw, 22⟩, ⟨7, .redeemN, 19⟩, ⟨8, .redeemN, 20⟩, ⟨9, .withdraw, 7⟩, ⟨10, .readOnly, 4⟩]⟩
theorem batchT084 : Valid hT084 [0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT085 : Panel := ⟨true, true, [⟨4, 6, 3, false⟩, ⟨2, 2, 3, true⟩, ⟨2, 3, 3, true⟩, ⟨3, 1, 3, true⟩, ⟨0, 4, 3, true⟩, ⟨1, 0, 3, true⟩, ⟨0, 5, 3, true⟩]⟩
theorem okT085 : correct pT085 ⟨1, 1, 5, 6, 1, 6, 1⟩ false := by decide
def hT085 : History := ⟨24, sample 37 6 56 41 15 8, [⟨1, .invoice, 6⟩, ⟨2, .withdraw, 13⟩, ⟨3, .withdraw, 8⟩, ⟨4, .redeemC, 13⟩, ⟨5, .redeemC, 6⟩, ⟨6, .withdraw, 11⟩, ⟨7, .redeemN, 20⟩, ⟨8, .invoice, 8⟩, ⟨9, .redeemN, 9⟩, ⟨10, .redeemC, 21⟩, ⟨11, .redeemN, 20⟩]⟩
theorem batchT085 : Valid hT085 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT086 : Panel := ⟨true, true, [⟨0, 5, 2, true⟩, ⟨0, 0, 6, true⟩, ⟨1, 1, 5, true⟩, ⟨0, 4, 1, false⟩, ⟨1, 6, 6, true⟩, ⟨2, 2, 4, false⟩, ⟨2, 3, 3, false⟩]⟩
theorem okT086 : correct pT086 ⟨1, 1, 4, 6, 6, 4, 3⟩ false := by decide
def hT086 : History := ⟨49, sample 39 67 5 29 92 7, [⟨1, .convert, 24⟩, ⟨2, .invoice, 23⟩, ⟨3, .convert, 9⟩, ⟨4, .withdraw, 18⟩, ⟨5, .invoice, 3⟩, ⟨6, .convert, 7⟩, ⟨7, .convert, 23⟩, ⟨8, .withdraw, 19⟩, ⟨9, .convert, 3⟩, ⟨10, .invoice, 16⟩, ⟨11, .invoice, 43⟩]⟩
theorem batchT086 : Valid hT086 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT087 : Panel := ⟨true, true, [⟨3, 1, 3, true⟩, ⟨1, 0, 3, true⟩, ⟨5, 1, 3, true⟩, ⟨6, 3, 3, true⟩, ⟨4, 3, 3, false⟩, ⟨0, 0, 3, false⟩, ⟨2, 2, 3, true⟩]⟩
theorem okT087 : correct pT087 ⟨1, 1, 6, 5, 1, 5, 1⟩ false := by decide
def hT087 : History := ⟨10, sample 46 43 28 26 5 5, [⟨1, .redeemC, 21⟩, ⟨2, .redeemN, 20⟩, ⟨3, .convert, 4⟩, ⟨4, .convert, 2⟩, ⟨5, .withdraw, 13⟩, ⟨6, .convert, 20⟩, ⟨7, .withdraw, 9⟩, ⟨8, .redeemN, 3⟩, ⟨9, .convert, 8⟩, ⟨10, .invoice, 4⟩, ⟨11, .withdraw, 20⟩, ⟨12, .convert, 9⟩]⟩
theorem batchT087 : Valid hT087 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT088 : Panel := ⟨true, true, [⟨5, 1, 3, false⟩, ⟨0, 3, 5, true⟩, ⟨2, 0, 3, true⟩, ⟨3, 4, 5, true⟩, ⟨4, 5, 3, true⟩, ⟨1, 6, 5, true⟩, ⟨6, 2, 3, true⟩]⟩
theorem okT088 : correct pT088 ⟨1, 1, 6, 6, 2, 6, 2⟩ false := by decide
def hT088 : History := ⟨38, sample 35 17 29 40 27 10, [⟨1, .redeemC, 11⟩, ⟨2, .redeemC, 11⟩, ⟨3, .invoice, 2⟩, ⟨4, .withdraw, 11⟩, ⟨5, .invoice, 24⟩, ⟨6, .redeemN, 3⟩, ⟨7, .withdraw, 15⟩, ⟨8, .convert, 5⟩, ⟨9, .convert, 10⟩, ⟨10, .withdraw, 5⟩, ⟨11, .redeemN, 21⟩, ⟨12, .redeemC, 19⟩]⟩
theorem batchT088 : Valid hT088 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT089 : Panel := ⟨true, true, [⟨3, 0, 6, false⟩, ⟨4, 4, 1, true⟩, ⟨6, 3, 1, true⟩, ⟨0, 1, 1, true⟩, ⟨2, 0, 0, false⟩, ⟨1, 3, 1, true⟩, ⟨5, 2, 1, true⟩]⟩
theorem okT089 : correct pT089 ⟨1, 1, 6, 5, 3, 5, 1⟩ false := by decide
def hT089 : History := ⟨12, sample 3 72 62 19 0 8, [⟨1, .redeemN, 17⟩, ⟨2, .convert, 23⟩, ⟨3, .convert, 24⟩, ⟨4, .redeemN, 17⟩, ⟨5, .convert, 18⟩, ⟨6, .redeemC, 7⟩, ⟨7, .redeemN, 16⟩, ⟨8, .redeemN, 7⟩, ⟨9, .redeemC, 6⟩]⟩
theorem batchT089 : Valid hT089 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT090 : Panel := ⟨true, true, [⟨4, 5, 1, true⟩, ⟨1, 0, 3, true⟩, ⟨3, 3, 5, true⟩, ⟨5, 2, 0, true⟩, ⟨0, 6, 4, true⟩, ⟨6, 4, 2, false⟩, ⟨2, 1, 6, false⟩]⟩
theorem okT090 : correct pT090 ⟨1, 1, 6, 6, 7, 5, 5⟩ true := by decide
def hT090 : History := ⟨27, sample 26 44 27 2 14 8, [⟨1, .convert, 13⟩, ⟨2, .invoice, 6⟩, ⟨3, .withdraw, 5⟩, ⟨4, .redeemN, 20⟩, ⟨5, .convert, 4⟩, ⟨6, .withdraw, 10⟩, ⟨7, .invoice, 7⟩, ⟨8, .withdraw, 7⟩, ⟨9, .redeemN, 28⟩]⟩
theorem batchT090 : Valid hT090 [0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT091 : Panel := ⟨true, true, [⟨0, 1, 0, true⟩, ⟨2, 0, 5, false⟩, ⟨1, 0, 6, false⟩, ⟨2, 2, 4, false⟩, ⟨1, 0, 2, true⟩, ⟨3, 3, 3, true⟩, ⟨0, 2, 3, true⟩]⟩
theorem okT091 : correct pT091 ⟨1, 1, 5, 4, 6, 4, 3⟩ false := by decide
def hT091 : History := ⟨18, sample 13 84 32 19 5 12, [⟨1, .withdraw, 12⟩, ⟨2, .redeemN, 17⟩, ⟨3, .convert, 20⟩, ⟨4, .convert, 4⟩, ⟨5, .redeemN, 10⟩, ⟨6, .convert, 23⟩, ⟨7, .convert, 14⟩, ⟨8, .redeemC, 11⟩, ⟨9, .redeemC, 5⟩, ⟨10, .convert, 23⟩]⟩
theorem batchT091 : Valid hT091 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT092 : Panel := ⟨true, true, [⟨0, 1, 3, true⟩, ⟨1, 0, 6, false⟩, ⟨2, 0, 5, true⟩, ⟨0, 1, 2, true⟩, ⟨2, 2, 4, true⟩, ⟨1, 1, 1, true⟩, ⟨0, 0, 2, true⟩]⟩
theorem okT092 : correct pT092 ⟨1, 1, 4, 4, 6, 6, 5⟩ false := by decide
def hT092 : History := ⟨46, sample 12 59 38 43 42 6, [⟨1, .convert, 23⟩, ⟨2, .convert, 24⟩, ⟨3, .invoice, 17⟩, ⟨4, .convert, 8⟩, ⟨5, .redeemN, 23⟩, ⟨6, .redeemC, 14⟩, ⟨7, .withdraw, 9⟩, ⟨8, .redeemC, 22⟩, ⟨9, .invoice, 21⟩, ⟨1, .redeemN, 13⟩]⟩
theorem batchT092 : Valid hT092 [0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT093 : Panel := ⟨true, false, [⟨2, 2, 6, true⟩, ⟨1, 1, 4, true⟩, ⟨3, 2, 6, true⟩, ⟨0, 0, 4, true⟩, ⟨2, 1, 4, true⟩, ⟨0, 0, 6, true⟩, ⟨3, 3, 6, false⟩]⟩
theorem okT093 : correct pT093 ⟨1, 0, 5, 5, 2, 6, 2⟩ false := by decide
def hT093 : History := ⟨21, sample 6 51 77 39 20 0, [⟨1, .redeemN, 18⟩, ⟨2, .invoice, 3⟩, ⟨3, .redeemN, 10⟩, ⟨4, .redeemN, 23⟩, ⟨5, .invoice, 14⟩, ⟨6, .redeemN, 24⟩, ⟨7, .convert, 15⟩, ⟨8, .redeemC, 20⟩, ⟨9, .convert, 12⟩, ⟨10, .redeemC, 19⟩, ⟨11, .convert, 20⟩]⟩
theorem batchT093 : Valid hT093 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT094 : Panel := ⟨true, true, [⟨4, 1, 2, false⟩, ⟨1, 1, 3, false⟩, ⟨2, 2, 2, false⟩, ⟨6, 0, 1, true⟩, ⟨0, 0, 1, true⟩, ⟨3, 0, 2, true⟩, ⟨5, 2, 6, true⟩]⟩
theorem okT094 : correct pT094 ⟨1, 1, 6, 4, 4, 4, 3⟩ false := by decide
def hT094 : History := ⟨70, sample 24 46 8 29 67 5, [⟨1, .redeemC, 23⟩, ⟨2, .withdraw, 5⟩, ⟨3, .convert, 14⟩, ⟨4, .invoice, 12⟩, ⟨5, .withdraw, 2⟩, ⟨6, .convert, 23⟩, ⟨7, .invoice, 22⟩, ⟨8, .invoice, 12⟩, ⟨9, .withdraw, 14⟩, ⟨10, .convert, 3⟩, ⟨11, .readOnly, 4⟩]⟩
theorem batchT094 : Valid hT094 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT095 : Panel := ⟨false, true, [⟨3, 0, 6, true⟩, ⟨0, 1, 5, false⟩, ⟨0, 1, 5, true⟩, ⟨1, 4, 5, false⟩, ⟨2, 2, 6, true⟩, ⟨2, 3, 5, true⟩, ⟨3, 0, 5, true⟩]⟩
theorem okT095 : correct pT095 ⟨0, 1, 5, 5, 2, 5, 2⟩ false := by decide
def hT095 : History := ⟨41, sample 41 34 46 39 29 10, [⟨1, .withdraw, 10⟩, ⟨2, .redeemN, 7⟩, ⟨3, .withdraw, 14⟩, ⟨4, .redeemN, 12⟩, ⟨5, .invoice, 24⟩, ⟨6, .redeemN, 23⟩, ⟨7, .redeemC, 9⟩, ⟨8, .convert, 20⟩, ⟨9, .redeemC, 17⟩, ⟨10, .convert, 6⟩, ⟨11, .redeemC, 12⟩, ⟨12, .withdraw, 12⟩]⟩
theorem batchT095 : Valid hT095 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT096 : Panel := ⟨true, true, [⟨6, 0, 1, true⟩, ⟨1, 3, 3, true⟩, ⟨4, 6, 4, true⟩, ⟨5, 4, 4, true⟩, ⟨3, 1, 1, true⟩, ⟨2, 5, 0, true⟩, ⟨0, 2, 5, true⟩]⟩
theorem okT096 : correct pT096 ⟨1, 1, 6, 6, 5, 7, 5⟩ true := by decide
def hT096 : History := ⟨26, sample 0 50 53 26 37 11, [⟨1, .invoice, 10⟩, ⟨2, .redeemN, 24⟩, ⟨3, .redeemC, 14⟩, ⟨4, .redeemN, 8⟩, ⟨5, .redeemN, 15⟩, ⟨6, .redeemC, 9⟩, ⟨7, .convert, 6⟩, ⟨8, .convert, 7⟩, ⟨9, .convert, 10⟩, ⟨10, .convert, 5⟩, ⟨11, .convert, 18⟩, ⟨12, .invoice, 16⟩]⟩
theorem batchT096 : Valid hT096 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT097 : Panel := ⟨true, true, [⟨3, 0, 5, true⟩, ⟨1, 6, 3, true⟩, ⟨3, 1, 2, true⟩, ⟨0, 4, 0, true⟩, ⟨4, 3, 0, true⟩, ⟨2, 2, 5, true⟩, ⟨0, 5, 3, true⟩]⟩
theorem okT097 : correct pT097 ⟨1, 1, 5, 6, 4, 7, 4⟩ true := by decide
def hT097 : History := ⟨19, sample 18 6 68 1 16 7, [⟨1, .invoice, 5⟩, ⟨2, .invoice, 7⟩, ⟨3, .redeemN, 20⟩, ⟨4, .redeemN, 9⟩, ⟨5, .convert, 2⟩, ⟨6, .redeemN, 14⟩, ⟨7, .redeemN, 19⟩, ⟨8, .withdraw, 16⟩, ⟨9, .redeemN, 4⟩]⟩
theorem batchT097 : Valid hT097 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT098 : Panel := ⟨true, true, [⟨3, 5, 5, true⟩, ⟨1, 1, 0, true⟩, ⟨0, 4, 5, false⟩, ⟨2, 6, 0, true⟩, ⟨0, 3, 0, false⟩, ⟨0, 0, 5, true⟩, ⟨3, 2, 0, false⟩]⟩
theorem okT098 : correct pT098 ⟨1, 1, 4, 6, 2, 4, 2⟩ false := by decide
def hT098 : History := ⟨23, sample 47 42 15 20 18 8, [⟨1, .convert, 15⟩, ⟨2, .withdraw, 2⟩, ⟨3, .withdraw, 17⟩, ⟨4, .withdraw, 14⟩, ⟨5, .redeemN, 8⟩, ⟨6, .withdraw, 12⟩, ⟨7, .invoice, 11⟩, ⟨8, .convert, 19⟩, ⟨9, .redeemC, 21⟩]⟩
theorem batchT098 : Valid hT098 [0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT099 : Panel := ⟨true, true, [⟨4, 0, 5, true⟩, ⟨1, 3, 3, true⟩, ⟨2, 4, 3, true⟩, ⟨6, 6, 3, true⟩, ⟨3, 2, 4, false⟩, ⟨0, 5, 5, true⟩, ⟨5, 1, 2, true⟩]⟩
theorem okT099 : correct pT099 ⟨1, 1, 6, 6, 4, 6, 3⟩ true := by decide
def hT099 : History := ⟨35, sample 11 47 51 4 30 9, [⟨1, .convert, 14⟩, ⟨2, .redeemN, 5⟩, ⟨3, .convert, 4⟩, ⟨4, .withdraw, 5⟩, ⟨5, .invoice, 7⟩, ⟨6, .redeemN, 23⟩, ⟨7, .redeemN, 22⟩, ⟨8, .convert, 14⟩, ⟨9, .invoice, 18⟩, ⟨10, .convert, 11⟩]⟩
theorem batchT099 : Valid hT099 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT100 : Panel := ⟨true, true, [⟨4, 1, 1, true⟩, ⟨3, 2, 1, true⟩, ⟨5, 1, 3, true⟩, ⟨6, 3, 1, true⟩, ⟨0, 2, 1, true⟩, ⟨2, 0, 1, true⟩, ⟨1, 0, 3, true⟩]⟩
theorem okT100 : correct pT100 ⟨1, 1, 6, 5, 2, 7, 2⟩ false := by decide
def hT100 : History := ⟨17, sample 42 14 26 42 8 4, [⟨1, .withdraw, 2⟩, ⟨2, .redeemC, 22⟩, ⟨3, .redeemN, 4⟩, ⟨4, .withdraw, 14⟩, ⟨5, .convert, 10⟩, ⟨6, .convert, 4⟩, ⟨7, .redeemN, 20⟩, ⟨8, .withdraw, 22⟩, ⟨9, .invoice, 7⟩, ⟨10, .redeemC, 43⟩]⟩
theorem batchT100 : Valid hT100 [0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT101 : Panel := ⟨true, true, [⟨4, 5, 1, false⟩, ⟨1, 4, 3, true⟩, ⟨2, 3, 3, true⟩, ⟨0, 6, 3, true⟩, ⟨5, 1, 3, true⟩, ⟨3, 2, 3, true⟩, ⟨6, 0, 1, false⟩]⟩
theorem okT101 : correct pT101 ⟨1, 1, 6, 6, 2, 5, 1⟩ false := by decide
def hT101 : History := ⟨82, sample 15 22 9 41 74 10, [⟨1, .invoice, 20⟩, ⟨2, .invoice, 11⟩, ⟨3, .redeemN, 2⟩, ⟨4, .redeemC, 4⟩, ⟨5, .invoice, 11⟩, ⟨6, .redeemC, 18⟩, ⟨7, .convert, 19⟩, ⟨8, .invoice, 8⟩, ⟨9, .invoice, 19⟩, ⟨10, .withdraw, 12⟩, ⟨11, .redeemC, 12⟩]⟩
theorem batchT101 : Valid hT101 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT102 : Panel := ⟨true, true, [⟨4, 6, 5, false⟩, ⟨5, 4, 0, true⟩, ⟨1, 1, 0, true⟩, ⟨2, 2, 0, true⟩, ⟨0, 0, 0, true⟩, ⟨3, 3, 0, false⟩, ⟨0, 5, 0, true⟩]⟩
theorem okT102 : correct pT102 ⟨1, 1, 5, 6, 2, 5, 1⟩ false := by decide
def hT102 : History := ⟨40, sample 32 19 51 22 32 15, [⟨1, .convert, 11⟩, ⟨2, .redeemN, 13⟩, ⟨3, .redeemC, 10⟩, ⟨4, .invoice, 11⟩, ⟨5, .withdraw, 10⟩, ⟨6, .redeemN, 15⟩, ⟨7, .redeemN, 16⟩, ⟨8, .invoice, 3⟩, ⟨9, .invoice, 11⟩, ⟨10, .withdraw, 18⟩, ⟨1, .redeemC, 10⟩]⟩
theorem batchT102 : Valid hT102 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT103 : Panel := ⟨false, true, [⟨3, 1, 0, true⟩, ⟨1, 5, 4, true⟩, ⟨5, 6, 4, true⟩, ⟨0, 0, 0, true⟩, ⟨4, 4, 6, true⟩, ⟨6, 2, 6, true⟩, ⟨2, 3, 6, true⟩]⟩
theorem okT103 : correct pT103 ⟨0, 1, 6, 6, 3, 7, 3⟩ false := by decide
def hT103 : History := ⟨24, sample 12 36 40 88 23 0, [⟨1, .redeemC, 9⟩, ⟨2, .withdraw, 2⟩, ⟨3, .redeemN, 20⟩, ⟨4, .redeemC, 21⟩, ⟨5, .redeemC, 21⟩, ⟨6, .invoice, 20⟩, ⟨7, .redeemN, 18⟩, ⟨8, .convert, 12⟩, ⟨9, .redeemC, 12⟩, ⟨10, .withdraw, 6⟩, ⟨11, .convert, 19⟩, ⟨12, .redeemC, 24⟩]⟩
theorem batchT103 : Valid hT103 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT104 : Panel := ⟨true, true, [⟨0, 6, 0, true⟩, ⟨1, 1, 3, true⟩, ⟨0, 4, 5, false⟩, ⟨1, 2, 5, false⟩, ⟨1, 0, 5, true⟩, ⟨2, 3, 0, false⟩, ⟨0, 5, 0, true⟩]⟩
theorem okT104 : correct pT104 ⟨1, 1, 4, 6, 3, 4, 3⟩ false := by decide
def hT104 : History := ⟨9, sample 31 2 53 54 2 2, [⟨1, .redeemN, 13⟩, ⟨2, .redeemC, 3⟩, ⟨3, .withdraw, 21⟩, ⟨4, .redeemC, 16⟩, ⟨5, .redeemN, 20⟩, ⟨6, .redeemC, 15⟩, ⟨7, .redeemN, 7⟩, ⟨8, .redeemN, 3⟩, ⟨9, .redeemC, 5⟩, ⟨10, .withdraw, 8⟩, ⟨11, .redeemN, 9⟩, ⟨12, .raiseLimit, 4⟩]⟩
theorem batchT104 : Valid hT104 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT105 : Panel := ⟨true, true, [⟨2, 2, 5, true⟩, ⟨4, 0, 3, false⟩, ⟨0, 0, 5, true⟩, ⟨3, 2, 1, false⟩, ⟨6, 4, 3, false⟩, ⟨5, 1, 5, true⟩, ⟨1, 3, 5, true⟩]⟩
theorem okT105 : correct pT105 ⟨1, 1, 6, 5, 3, 4, 1⟩ false := by decide
def hT105 : History := ⟨69, sample 17 23 17 18 55 15, [⟨1, .invoice, 2⟩, ⟨2, .withdraw, 12⟩, ⟨3, .invoice, 20⟩, ⟨4, .convert, 13⟩, ⟨5, .invoice, 21⟩, ⟨6, .redeemN, 11⟩, ⟨7, .invoice, 11⟩, ⟨8, .convert, 8⟩, ⟨9, .redeemC, 18⟩]⟩
theorem batchT105 : Valid hT105 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT106 : Panel := ⟨true, true, [⟨1, 2, 3, true⟩, ⟨1, 2, 5, false⟩, ⟨0, 0, 4, true⟩, ⟨4, 1, 4, true⟩, ⟨0, 3, 3, true⟩, ⟨2, 0, 6, true⟩, ⟨3, 3, 4, true⟩]⟩
theorem okT106 : correct pT106 ⟨1, 1, 5, 5, 4, 6, 3⟩ true := by decide
def hT106 : History := ⟨85, sample 10 55 4 12 135 16, [⟨1, .invoice, 19⟩, ⟨2, .invoice, 20⟩, ⟨3, .convert, 11⟩, ⟨4, .redeemC, 7⟩, ⟨5, .convert, 17⟩, ⟨6, .withdraw, 10⟩, ⟨7, .invoice, 24⟩, ⟨8, .convert, 5⟩, ⟨9, .invoice, 70⟩]⟩
theorem batchT106 : Valid hT106 [0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT107 : Panel := ⟨true, true, [⟨2, 1, 4, false⟩, ⟨1, 5, 4, true⟩, ⟨3, 0, 4, true⟩, ⟨0, 2, 4, false⟩, ⟨1, 4, 4, true⟩, ⟨0, 6, 4, true⟩, ⟨2, 3, 4, true⟩]⟩
theorem okT107 : correct pT107 ⟨1, 1, 5, 6, 1, 5, 1⟩ false := by decide
def hT107 : History := ⟨87, sample 5 64 13 8 80 10, [⟨1, .invoice, 18⟩, ⟨2, .redeemC, 2⟩, ⟨3, .invoice, 21⟩, ⟨4, .convert, 17⟩, ⟨5, .invoice, 13⟩, ⟨6, .redeemN, 8⟩, ⟨7, .convert, 8⟩, ⟨8, .convert, 18⟩, ⟨9, .convert, 21⟩, ⟨10, .invoice, 23⟩]⟩
theorem batchT107 : Valid hT107 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT108 : Panel := ⟨true, true, [⟨0, 1, 3, false⟩, ⟨1, 2, 2, true⟩, ⟨1, 0, 2, true⟩, ⟨3, 3, 5, true⟩, ⟨0, 4, 3, true⟩, ⟨2, 5, 5, false⟩, ⟨3, 0, 2, true⟩]⟩
theorem okT108 : correct pT108 ⟨1, 1, 5, 5, 3, 5, 3⟩ false := by decide
def hT108 : History := ⟨66, sample 44 27 5 33 59 1, [⟨1, .redeemC, 24⟩, ⟨2, .redeemC, 7⟩, ⟨3, .withdraw, 8⟩, ⟨4, .withdraw, 19⟩, ⟨5, .convert, 12⟩, ⟨6, .withdraw, 9⟩, ⟨7, .convert, 13⟩, ⟨8, .invoice, 21⟩, ⟨9, .invoice, 21⟩, ⟨10, .invoice, 18⟩]⟩
theorem batchT108 : Valid hT108 [0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT109 : Panel := ⟨true, true, [⟨2, 0, 5, true⟩, ⟨0, 1, 4, true⟩, ⟨3, 2, 3, true⟩, ⟨5, 1, 1, true⟩, ⟨4, 3, 4, true⟩, ⟨1, 2, 5, true⟩, ⟨6, 0, 4, true⟩]⟩
theorem okT109 : correct pT109 ⟨1, 1, 6, 5, 4, 7, 4⟩ true := by decide
def hT109 : History := ⟨43, sample 2 27 41 57 38 13, [⟨1, .redeemC, 8⟩, ⟨2, .invoice, 20⟩, ⟨3, .redeemC, 24⟩, ⟨4, .redeemN, 7⟩, ⟨5, .redeemC, 16⟩, ⟨6, .redeemN, 24⟩, ⟨7, .redeemC, 6⟩, ⟨8, .invoice, 10⟩, ⟨9, .convert, 13⟩, ⟨10, .redeemN, 7⟩, ⟨11, .convert, 10⟩]⟩
theorem batchT109 : Valid hT109 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT110 : Panel := ⟨true, false, [⟨3, 6, 4, true⟩, ⟨0, 3, 4, true⟩, ⟨2, 2, 4, true⟩, ⟨6, 5, 4, true⟩, ⟨5, 4, 4, false⟩, ⟨1, 1, 4, true⟩, ⟨4, 0, 4, true⟩]⟩
theorem okT110 : correct pT110 ⟨1, 0, 6, 6, 1, 6, 1⟩ false := by decide
def hT110 : History := ⟨29, sample 6 27 49 62 26 4, [⟨1, .invoice, 8⟩, ⟨2, .redeemN, 21⟩, ⟨3, .convert, 21⟩, ⟨4, .redeemC, 17⟩, ⟨5, .convert, 4⟩, ⟨6, .invoice, 6⟩, ⟨7, .redeemC, 24⟩, ⟨8, .invoice, 7⟩, ⟨9, .redeemC, 7⟩, ⟨10, .redeemC, 9⟩, ⟨11, .redeemC, 63⟩]⟩
theorem batchT110 : Valid hT110 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT111 : Panel := ⟨true, true, [⟨0, 4, 3, true⟩, ⟨0, 0, 4, false⟩, ⟨2, 5, 3, true⟩, ⟨0, 3, 6, false⟩, ⟨1, 1, 4, true⟩, ⟨3, 6, 1, true⟩, ⟨1, 2, 4, false⟩]⟩
theorem okT111 : correct pT111 ⟨1, 1, 4, 6, 4, 4, 3⟩ false := by decide
def hT111 : History := ⟨58, sample 32 22 48 11 50 5, [⟨1, .redeemN, 12⟩, ⟨2, .invoice, 18⟩, ⟨3, .redeemN, 21⟩, ⟨4, .invoice, 19⟩, ⟨5, .redeemC, 4⟩, ⟨6, .redeemN, 4⟩, ⟨7, .withdraw, 16⟩, ⟨8, .convert, 14⟩, ⟨9, .invoice, 3⟩, ⟨10, .invoice, 8⟩, ⟨11, .redeemN, 5⟩, ⟨12, .withdraw, 16⟩]⟩
theorem batchT111 : Valid hT111 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT112 : Panel := ⟨false, true, [⟨1, 1, 5, true⟩, ⟨4, 3, 0, true⟩, ⟨3, 2, 3, true⟩, ⟨0, 0, 4, true⟩, ⟨0, 0, 2, true⟩, ⟨1, 2, 0, true⟩, ⟨2, 1, 6, true⟩]⟩
theorem okT112 : correct pT112 ⟨0, 1, 5, 5, 6, 7, 6⟩ false := by decide
def hT112 : History := ⟨50, sample 34 39 26 42 38 9, [⟨1, .invoice, 10⟩, ⟨2, .convert, 16⟩, ⟨3, .redeemC, 3⟩, ⟨4, .redeemC, 11⟩, ⟨5, .invoice, 24⟩, ⟨6, .withdraw, 6⟩, ⟨7, .redeemC, 23⟩, ⟨8, .convert, 12⟩, ⟨9, .withdraw, 3⟩, ⟨10, .redeemN, 20⟩, ⟨11, .convert, 4⟩, ⟨1, .withdraw, 18⟩]⟩
theorem batchT112 : Valid hT112 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT113 : Panel := ⟨true, true, [⟨4, 0, 5, true⟩, ⟨2, 1, 0, true⟩, ⟨3, 4, 3, true⟩, ⟨0, 0, 4, true⟩, ⟨5, 2, 6, true⟩, ⟨6, 2, 2, true⟩, ⟨1, 3, 1, true⟩]⟩
theorem okT113 : correct pT113 ⟨1, 1, 6, 5, 7, 7, 7⟩ true := by decide
def hT113 : History := ⟨44, sample 19 55 20 29 29 13, [⟨1, .invoice, 24⟩, ⟨2, .withdraw, 7⟩, ⟨3, .redeemC, 13⟩, ⟨4, .redeemN, 16⟩, ⟨5, .redeemC, 16⟩, ⟨6, .convert, 17⟩, ⟨7, .withdraw, 8⟩, ⟨8, .convert, 11⟩, ⟨9, .convert, 19⟩]⟩
theorem batchT113 : Valid hT113 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT114 : Panel := ⟨true, true, [⟨6, 1, 0, true⟩, ⟨3, 4, 3, false⟩, ⟨2, 0, 1, true⟩, ⟨1, 2, 2, true⟩, ⟨5, 3, 4, true⟩, ⟨4, 0, 6, true⟩, ⟨0, 1, 4, true⟩]⟩
theorem okT114 : correct pT114 ⟨1, 1, 6, 5, 6, 6, 5⟩ true := by decide
def hT114 : History := ⟨14, sample 19 34 25 60 6 10, [⟨1, .redeemC, 6⟩, ⟨2, .redeemC, 24⟩, ⟨3, .convert, 16⟩, ⟨4, .redeemC, 15⟩, ⟨5, .withdraw, 4⟩, ⟨6, .redeemC, 14⟩, ⟨7, .redeemN, 20⟩, ⟨8, .withdraw, 11⟩, ⟨9, .voteReward, 4⟩]⟩
theorem batchT114 : Valid hT114 [0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT115 : Panel := ⟨true, false, [⟨2, 1, 5, true⟩, ⟨4, 3, 6, true⟩, ⟨5, 2, 3, true⟩, ⟨1, 0, 2, true⟩, ⟨3, 3, 1, true⟩, ⟨6, 0, 4, true⟩, ⟨0, 1, 0, true⟩]⟩
theorem okT115 : correct pT115 ⟨1, 0, 6, 5, 7, 7, 7⟩ false := by decide
def hT115 : History := ⟨63, sample 2 36 9 20 62 1, [⟨1, .convert, 6⟩, ⟨2, .invoice, 2⟩, ⟨3, .redeemC, 12⟩, ⟨4, .invoice, 7⟩, ⟨5, .invoice, 12⟩, ⟨6, .invoice, 12⟩, ⟨7, .invoice, 14⟩, ⟨8, .redeemN, 5⟩, ⟨9, .invoice, 8⟩, ⟨10, .convert, 22⟩]⟩
theorem batchT115 : Valid hT115 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT116 : Panel := ⟨true, true, [⟨0, 2, 6, true⟩, ⟨5, 4, 6, true⟩, ⟨3, 6, 6, true⟩, ⟨4, 0, 6, true⟩, ⟨6, 5, 6, true⟩, ⟨1, 1, 6, true⟩, ⟨2, 3, 6, true⟩]⟩
theorem okT116 : correct pT116 ⟨1, 1, 6, 6, 1, 7, 1⟩ false := by decide
def hT116 : History := ⟨69, sample 24 11 24 17 110 16, [⟨1, .withdraw, 14⟩, ⟨2, .redeemN, 18⟩, ⟨3, .invoice, 13⟩, ⟨4, .invoice, 15⟩, ⟨5, .convert, 4⟩, ⟨6, .invoice, 8⟩, ⟨7, .withdraw, 4⟩, ⟨8, .redeemC, 15⟩, ⟨9, .invoice, 13⟩, ⟨10, .invoice, 54⟩]⟩
theorem batchT116 : Valid hT116 [0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT117 : Panel := ⟨true, true, [⟨2, 1, 6, true⟩, ⟨3, 3, 3, true⟩, ⟨1, 2, 2, true⟩, ⟨4, 3, 5, true⟩, ⟨1, 0, 1, false⟩, ⟨0, 1, 0, true⟩, ⟨0, 0, 0, true⟩]⟩
theorem okT117 : correct pT117 ⟨1, 1, 5, 5, 6, 6, 5⟩ true := by decide
def hT117 : History := ⟨72, sample 21 63 20 22 56 14, [⟨1, .redeemN, 13⟩, ⟨2, .convert, 17⟩, ⟨3, .withdraw, 14⟩, ⟨4, .invoice, 23⟩, ⟨5, .convert, 22⟩, ⟨6, .redeemC, 22⟩, ⟨7, .invoice, 7⟩, ⟨8, .withdraw, 4⟩, ⟨9, .convert, 23⟩, ⟨10, .redeemN, 5⟩, ⟨11, .invoice, 23⟩]⟩
theorem batchT117 : Valid hT117 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT118 : Panel := ⟨true, false, [⟨3, 2, 6, true⟩, ⟨0, 4, 1, true⟩, ⟨5, 3, 2, true⟩, ⟨4, 1, 0, true⟩, ⟨2, 6, 3, true⟩, ⟨1, 5, 4, true⟩, ⟨0, 0, 5, true⟩]⟩
theorem okT118 : correct pT118 ⟨1, 0, 5, 6, 7, 7, 7⟩ false := by decide
def hT118 : History := ⟨17, sample 12 23 30 27 19 2, [⟨1, .redeemN, 13⟩, ⟨2, .withdraw, 8⟩, ⟨3, .invoice, 7⟩, ⟨4, .redeemC, 2⟩, ⟨5, .redeemC, 9⟩, ⟨6, .convert, 9⟩, ⟨7, .convert, 12⟩, ⟨8, .redeemC, 5⟩, ⟨9, .redeemN, 17⟩, ⟨10, .invoice, 8⟩, ⟨11, .redeemC, 12⟩]⟩
theorem batchT118 : Valid hT118 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT119 : Panel := ⟨true, true, [⟨0, 0, 3, true⟩, ⟨3, 5, 3, true⟩, ⟨2, 1, 3, true⟩, ⟨2, 4, 3, true⟩, ⟨0, 2, 1, false⟩, ⟨0, 3, 5, false⟩, ⟨1, 6, 3, true⟩]⟩
theorem okT119 : correct pT119 ⟨1, 1, 4, 6, 3, 5, 1⟩ false := by decide
def hT119 : History := ⟨85, sample 31 44 2 63 72 16, [⟨1, .invoice, 20⟩, ⟨2, .invoice, 21⟩, ⟨3, .redeemC, 23⟩, ⟨4, .redeemC, 10⟩, ⟨5, .convert, 17⟩, ⟨6, .redeemC, 6⟩, ⟨7, .redeemC, 5⟩, ⟨8, .withdraw, 24⟩, ⟨9, .withdraw, 5⟩, ⟨10, .invoice, 24⟩, ⟨11, .redeemC, 13⟩, ⟨12, .convert, 19⟩]⟩
theorem batchT119 : Valid hT119 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT120 : Panel := ⟨true, true, [⟨0, 4, 4, true⟩, ⟨4, 1, 4, true⟩, ⟨4, 0, 0, true⟩, ⟨0, 6, 2, true⟩, ⟨2, 3, 2, true⟩, ⟨1, 2, 0, true⟩, ⟨3, 5, 0, true⟩]⟩
theorem okT120 : correct pT120 ⟨1, 1, 5, 6, 3, 7, 3⟩ false := by decide
def hT120 : History := ⟨73, sample 20 17 37 24 67 7, [⟨1, .invoice, 21⟩, ⟨2, .redeemN, 12⟩, ⟨3, .withdraw, 5⟩, ⟨4, .redeemC, 4⟩, ⟨5, .redeemN, 22⟩, ⟨6, .withdraw, 7⟩, ⟨7, .invoice, 18⟩, ⟨8, .invoice, 20⟩, ⟨9, .withdraw, 6⟩, ⟨10, .invoice, 5⟩, ⟨11, .redeemC, 13⟩, ⟨12, .redeemN, 38⟩]⟩
theorem batchT120 : Valid hT120 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide

def pT121 : Panel := ⟨true, true, [⟨1, 5, 2, false⟩, ⟨0, 2, 2, true⟩, ⟨2, 3, 2, true⟩, ⟨3, 6, 2, true⟩, ⟨0, 1, 4, false⟩, ⟨1, 0, 2, true⟩, ⟨0, 4, 4, false⟩]⟩
theorem okT121 : correct pT121 ⟨1, 1, 4, 6, 2, 4, 1⟩ false := by decide
def hT121 : History := ⟨17, sample 81 8 30 33 15 0, [⟨1, .invoice, 12⟩, ⟨2, .redeemC, 8⟩, ⟨3, .redeemN, 23⟩, ⟨4, .redeemC, 19⟩, ⟨5, .withdraw, 24⟩, ⟨6, .withdraw, 9⟩, ⟨7, .withdraw, 17⟩, ⟨8, .withdraw, 24⟩, ⟨9, .redeemC, 2⟩]⟩
theorem batchT121 : Valid hT121 [0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT122 : Panel := ⟨true, true, [⟨3, 1, 5, true⟩, ⟨1, 2, 5, true⟩, ⟨0, 6, 6, true⟩, ⟨2, 0, 6, true⟩, ⟨6, 4, 6, true⟩, ⟨4, 5, 5, true⟩, ⟨5, 3, 6, true⟩]⟩
theorem okT122 : correct pT122 ⟨1, 1, 6, 6, 2, 7, 2⟩ false := by decide
def hT122 : History := ⟨27, sample 52 7 9 16 21 7, [⟨1, .redeemN, 2⟩, ⟨2, .convert, 3⟩, ⟨3, .withdraw, 4⟩, ⟨4, .redeemN, 5⟩, ⟨5, .withdraw, 23⟩, ⟨6, .invoice, 12⟩, ⟨7, .withdraw, 24⟩, ⟨8, .invoice, 8⟩, ⟨1, .redeemC, 9⟩]⟩
theorem batchT122 : Valid hT122 [0, 0, 0, 0, 0, 0, 0, 0, 1] := by decide

def pT123 : Panel := ⟨true, true, [⟨1, 0, 0, true⟩, ⟨5, 2, 0, true⟩, ⟨0, 1, 6, true⟩, ⟨3, 2, 3, false⟩, ⟨4, 1, 0, false⟩, ⟨6, 3, 3, true⟩, ⟨2, 0, 4, true⟩]⟩
theorem okT123 : correct pT123 ⟨1, 1, 6, 5, 4, 5, 4⟩ true := by decide
def hT123 : History := ⟨37, sample 22 79 1 0 24 7, [⟨1, .convert, 13⟩, ⟨2, .invoice, 11⟩, ⟨3, .invoice, 4⟩, ⟨4, .withdraw, 6⟩, ⟨5, .withdraw, 8⟩, ⟨6, .convert, 23⟩, ⟨7, .invoice, 8⟩, ⟨8, .convert, 20⟩, ⟨9, .convert, 11⟩, ⟨10, .convert, 9⟩]⟩
theorem batchT123 : Valid hT123 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT124 : Panel := ⟨true, true, [⟨0, 1, 0, true⟩, ⟨2, 0, 2, true⟩, ⟨0, 3, 2, true⟩, ⟨1, 0, 6, true⟩, ⟨1, 0, 2, true⟩, ⟨0, 3, 0, false⟩, ⟨1, 2, 6, false⟩]⟩
theorem okT124 : correct pT124 ⟨1, 1, 4, 4, 3, 5, 3⟩ false := by decide
def hT124 : History := ⟨4, sample 35 46 25 68 5 4, [⟨1, .redeemC, 21⟩, ⟨2, .convert, 15⟩, ⟨3, .redeemC, 20⟩, ⟨4, .redeemN, 9⟩, ⟨5, .withdraw, 20⟩, ⟨6, .redeemN, 12⟩, ⟨7, .redeemC, 7⟩, ⟨8, .convert, 23⟩, ⟨9, .redeemC, 18⟩, ⟨10, .raiseLimit, 4⟩]⟩
theorem batchT124 : Valid hT124 [0, 0, 0, 0, 0, 0, 0, 0, 0, 2] := by decide

def pT125 : Panel := ⟨true, true, [⟨4, 1, 4, true⟩, ⟨1, 6, 2, false⟩, ⟨6, 0, 2, true⟩, ⟨0, 4, 1, false⟩, ⟨5, 3, 0, true⟩, ⟨3, 5, 2, true⟩, ⟨2, 2, 1, false⟩]⟩
theorem okT125 : correct pT125 ⟨1, 1, 6, 6, 4, 4, 3⟩ false := by decide
def hT125 : History := ⟨45, sample 33 19 43 33 42 8, [⟨1, .invoice, 15⟩, ⟨2, .redeemN, 18⟩, ⟨3, .redeemC, 22⟩, ⟨4, .withdraw, 15⟩, ⟨5, .redeemN, 8⟩, ⟨6, .redeemC, 3⟩, ⟨7, .convert, 2⟩, ⟨8, .redeemN, 14⟩, ⟨9, .convert, 11⟩, ⟨10, .withdraw, 15⟩, ⟨11, .invoice, 21⟩]⟩
theorem batchT125 : Valid hT125 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT126 : Panel := ⟨true, true, [⟨0, 0, 6, true⟩, ⟨2, 5, 6, true⟩, ⟨0, 4, 1, false⟩, ⟨3, 6, 4, true⟩, ⟨3, 1, 4, true⟩, ⟨1, 3, 4, true⟩, ⟨1, 2, 0, true⟩]⟩
theorem okT126 : correct pT126 ⟨1, 1, 5, 6, 4, 6, 3⟩ true := by decide
def hT126 : History := ⟨47, sample 29 13 13 42 72 11, [⟨1, .redeemC, 19⟩, ⟨2, .convert, 6⟩, ⟨3, .withdraw, 4⟩, ⟨4, .invoice, 4⟩, ⟨5, .invoice, 13⟩, ⟨6, .invoice, 8⟩, ⟨7, .redeemN, 12⟩, ⟨8, .invoice, 5⟩, ⟨9, .withdraw, 12⟩, ⟨10, .redeemC, 16⟩, ⟨11, .invoice, 37⟩]⟩
theorem batchT126 : Valid hT126 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4] := by decide

def pT127 : Panel := ⟨true, true, [⟨4, 2, 3, true⟩, ⟨0, 3, 1, true⟩, ⟨2, 5, 0, true⟩, ⟨0, 6, 3, true⟩, ⟨1, 4, 0, true⟩, ⟨3, 1, 6, false⟩, ⟨3, 0, 4, true⟩]⟩
theorem okT127 : correct pT127 ⟨1, 1, 5, 6, 5, 6, 4⟩ true := by decide
def hT127 : History := ⟨30, sample 5 19 55 91 21 6, [⟨1, .redeemN, 13⟩, ⟨2, .redeemC, 22⟩, ⟨3, .redeemN, 14⟩, ⟨4, .convert, 18⟩, ⟨5, .redeemC, 8⟩, ⟨6, .redeemC, 12⟩, ⟨7, .invoice, 17⟩, ⟨8, .redeemN, 23⟩, ⟨9, .redeemC, 24⟩, ⟨10, .redeemC, 4⟩, ⟨11, .redeemN, 2⟩, ⟨12, .redeemC, 14⟩]⟩
theorem batchT127 : Valid hT127 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] := by decide

def pT128 : Panel := ⟨true, true, [⟨3, 4, 1, true⟩, ⟨0, 1, 5, true⟩, ⟨2, 0, 0, false⟩, ⟨4, 2, 3, true⟩, ⟨1, 3, 6, true⟩, ⟨0, 0, 4, true⟩, ⟨2, 3, 2, true⟩]⟩
theorem okT128 : correct pT128 ⟨1, 1, 5, 5, 7, 6, 6⟩ true := by decide
def hT128 : History := ⟨47, sample 44 3 7 60 28 14, [⟨1, .withdraw, 20⟩, ⟨2, .invoice, 22⟩, ⟨3, .invoice, 3⟩, ⟨4, .convert, 2⟩, ⟨5, .withdraw, 2⟩, ⟨6, .redeemC, 23⟩, ⟨7, .redeemC, 21⟩, ⟨8, .withdraw, 15⟩, ⟨9, .invoice, 2⟩, ⟨10, .redeemC, 12⟩, ⟨11, .redeemC, 4⟩, ⟨12, .convert, 2⟩]⟩
theorem batchT128 : Valid hT128 [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] := by decide


#print axioms okT065
#print axioms batchT065
#print axioms okT066
#print axioms batchT066
#print axioms okT067
#print axioms batchT067
#print axioms okT068
#print axioms batchT068
#print axioms okT069
#print axioms batchT069
#print axioms okT070
#print axioms batchT070
#print axioms okT071
#print axioms batchT071
#print axioms okT072
#print axioms batchT072
#print axioms okT073
#print axioms batchT073
#print axioms okT074
#print axioms batchT074
#print axioms okT075
#print axioms batchT075
#print axioms okT076
#print axioms batchT076
#print axioms okT077
#print axioms batchT077
#print axioms okT078
#print axioms batchT078
#print axioms okT079
#print axioms batchT079
#print axioms okT080
#print axioms batchT080
#print axioms okT081
#print axioms batchT081
#print axioms okT082
#print axioms batchT082
#print axioms okT083
#print axioms batchT083
#print axioms okT084
#print axioms batchT084
#print axioms okT085
#print axioms batchT085
#print axioms okT086
#print axioms batchT086
#print axioms okT087
#print axioms batchT087
#print axioms okT088
#print axioms batchT088
#print axioms okT089
#print axioms batchT089
#print axioms okT090
#print axioms batchT090
#print axioms okT091
#print axioms batchT091
#print axioms okT092
#print axioms batchT092
#print axioms okT093
#print axioms batchT093
#print axioms okT094
#print axioms batchT094
#print axioms okT095
#print axioms batchT095
#print axioms okT096
#print axioms batchT096
#print axioms okT097
#print axioms batchT097
#print axioms okT098
#print axioms batchT098
#print axioms okT099
#print axioms batchT099
#print axioms okT100
#print axioms batchT100
#print axioms okT101
#print axioms batchT101
#print axioms okT102
#print axioms batchT102
#print axioms okT103
#print axioms batchT103
#print axioms okT104
#print axioms batchT104
#print axioms okT105
#print axioms batchT105
#print axioms okT106
#print axioms batchT106
#print axioms okT107
#print axioms batchT107
#print axioms okT108
#print axioms batchT108
#print axioms okT109
#print axioms batchT109
#print axioms okT110
#print axioms batchT110
#print axioms okT111
#print axioms batchT111
#print axioms okT112
#print axioms batchT112
#print axioms okT113
#print axioms batchT113
#print axioms okT114
#print axioms batchT114
#print axioms okT115
#print axioms batchT115
#print axioms okT116
#print axioms batchT116
#print axioms okT117
#print axioms batchT117
#print axioms okT118
#print axioms batchT118
#print axioms okT119
#print axioms batchT119
#print axioms okT120
#print axioms batchT120
#print axioms okT121
#print axioms batchT121
#print axioms okT122
#print axioms batchT122
#print axioms okT123
#print axioms batchT123
#print axioms okT124
#print axioms batchT124
#print axioms okT125
#print axioms batchT125
#print axioms okT126
#print axioms batchT126
#print axioms okT127
#print axioms batchT127
#print axioms okT128
#print axioms batchT128
