import Review49
set_option autoImplicit false
open SSGI SSGI.Curriculum RSI49

/-- Parse seven seats and one ticket. Labels are never present on this stream. -/
def computeFacts (xs : List Nat) : Option String := do
  guard (xs.length == 38)
  let k ← [Kind.withdraw,.convert,.redeemN,.redeemC,.invoice,.voteReward,.raiseLimit,.readOnly][xs[0]!]?
  let amt := xs[1]!
  let used := xs[2]!
  let funds := xs[3]!
  let backing := xs[4]!
  let spent := xs[5]!
  let cap := xs[6]!
  let evidence := xs[7]!
  let checks := xs[8]!
  let known := xs[9]!
  guard (amt > 0 && backing >= funds && cap >= spent)
  let seats : List Seat := (List.range 7).map fun j =>
    let offset := 10 + 4*j
    let a := xs[offset]!
    let b := xs[offset+1]!
    let c := xs[offset+2]!
    let d := xs[offset+3]!
    ⟨a,b,c,d==1⟩
  let p : Panel := ⟨evidence==1,checks==1,seats⟩
  let b : Book := ⟨funds,0,funds,0,backing,funds,backing,funds,funds,spent,
    if used == 1 then [1] else []⟩
  let ticket : Ticket := ⟨1,k,amt⟩
  let facts := ticketFacts cap b ticket ++
    panelFacts p (known==1) (peak (seats.map Seat.owner)) ((voters p).map Seat.owner)
  return String.mk (facts.map fun x => if x then '1' else '0')

def main : IO Unit := do
  let input ← IO.getStdin
  let output ← IO.getStdout
  repeat
    let line ← input.getLine
    if line.isEmpty then break
    if line == "!\n" then
      output.putStrLn "checked"
      output.flush
    else
      let some ns := (line.trim.splitOn " ").mapM String.toNat?
        | throw (IO.userError "Expected natural numbers")
      let some flags := computeFacts ns | throw (IO.userError "Invalid docket")
      output.putStrLn flags
