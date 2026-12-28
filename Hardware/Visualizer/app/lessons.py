"""Checkpoint cycles were measured on the bundled C7 images, starting at reset."""
PROGRAMS = {
    "Pipeline fundamentals":"Pipeline", "Five-instruction warmup":"Warmup", "Data forwarding":"Forwarding",
    "Load-use stall":"Load", "Branch flush":"Branch", "Memory operations":"Memory",
    "UART discussion":"Discussion", "GPIO board":"GPIO", "Timer interrupt":"Timer",
    "MiniOS boot":"MiniOS"
}
# Cycle, focus stage (0..4), workspace, heading, explanation.
LESSONS = {
"Pipeline":[
(0,0,"Pipeline","Sum 32 squares","The program adds 1² through 32² in 64 instructions. Each ADDI builds the next square in x1. Each ADD adds that square to the sum in x2."),
(2,2,"Pipeline","Fill the pipeline","The first ADDI computes 1 in Execute. ADD is already decoding, and Fetch has the next ADDI. No instruction has retired yet."),
(4,2,"Pipeline","Five stages at work","The first result is ready in WB. Meanwhile EX adds 3 to the previous square to get 4. WB forwards 1 to the ALU."),
(5,4,"Pipeline","First retirement","The first instruction took five cycles to finish. The next instruction is already in writeback. Watch the retired count on the next edge."),
(6,4,"Pipeline","One cycle later","The second instruction has finished. The first two instructions took six cycles together. From here, each clock edge completes another instruction."),
(20,2,"Pipeline","Sixteen results","Eight squares sum to 204. The processor has finished 16 instructions in 20 cycles. The serial model has finished four in the same time."),
(36,2,"Pipeline","Halfway through","The first 16 squares sum to 1,496. Follow the diagonal bands below. Each instruction takes five stages, but their work overlaps."),
(68,4,"Pipeline","64 results in 68 cycles","After four fill cycles, C7 retired one instruction per cycle with zero stalls. A serial model using five equal clock cycles per instruction would need 320 cycles.")],
"Warmup":[
(0,0,"Pipeline","Follow five instructions","Five independent ADDIs write 10 through 50 into x1–x5. Start at the reset PC. IF already sees the first word before the first edge."),
(1,1,"Pipeline","Decode the first ADDI","ID reads x0, which is always zero. The immediate supplies 10. While ID prepares those inputs, IF reads the next word at PC + 4."),
(2,2,"Pipeline","Execute in parallel","EX computes 0 + 10 while ID decodes the second instruction and IF fetches the third. Each instruction uses a different destination."),
(3,3,"Pipeline","Pass through MEM","ADDI has no memory access. MEM passes its ALU result onward. A load or store would use the same stage to communicate with the bus."),
(4,4,"Pipeline","All five stages are busy","WB holds 10 for x1. The next edge commits it. Read the diagonal bands in the timeline to see five instructions sharing the processor."),
(5,4,"Pipeline","The first write commits","x1 now contains 10. The first ADDI took five edges to retire. The second one can retire just one edge later because its earlier stages overlapped."),
(9,4,"Pipeline","Five results in nine cycles","Five writes have retired. With equal stage times, five serial five-step instructions need 25 slots. Overlap needs 9 here, an idealized 2.78× speedup. Padding NOPs follow.")],
"Forwarding":[
(0,0,"Pipeline","Find the dependencies","Two ADDIs produce x1 = 12 and x2 = 7. The following ADD needs both. Watch how EX gets the newest results before both reach the register file."),
(3,1,"Pipeline","Read before writeback","ADD is in ID. Neither producer has committed yet. Waiting for the register file would waste cycles. Track x1 and x2 into the next stage."),
(4,2,"Pipeline","Two bypasses at once","WB supplies 12 to input A and MEM supplies 7 to B. EX produces 19 for x3. The colored feedback paths show the selected producers."),
(5,2,"Pipeline","Use the newest result","SUB needs x3 immediately. MEM supplies 19, while WB supplies x2 = 7. Subtraction gives 12. A matching MEM writer takes priority over an older WB writer."),
(6,2,"Pipeline","Chain the dependencies","XOR receives x4 = 12 and x3 = 19. Bitwise XOR gives 31. The producer and consumer can remain one cycle apart because these are ALU results."),
(11,4,"Pipeline","Verify the chain","The final ADD commits 32 + 31 = 63 to x7. No load-use stall was needed. The jump back to the beginning is a separate control redirect.")],
"Load":[
(0,0,"Pipeline","Why a bypass can be too early","The program stores 42, loads it into x3 and immediately adds x3 to x2. A load computes an address in EX. Its data arrives later in MEM."),
(4,2,"Pipeline","Prepare the store","The base in x1 is 0x80000000. Adding 256 selects 0x80000100. The store payload is 42, forwarded from the preceding ADDI."),
(5,2,"Pipeline","Detect a RAW hazard","The load in EX will write x3. The ADD in ID reads x3. Both stages are valid, x3 is nonzero and memReadE is high. The detector disables both writes and asserts flushE."),
(6,3,"Pipeline","Hold two stages for one edge","IF and ID retain the same instructions. EX contains a bubble. The store has committed, so MEM can read 42. Red timeline cells mark the held stages."),
(7,2,"Pipeline","Forward the loaded data","The load is in WB. Its value now feeds EX input A. The ADD computes 42 + 42. Forwarding the EX address a cycle earlier would have produced the wrong sum."),
(10,4,"Pipeline","One stall was enough","x4 now contains 84. Only one bubble was needed for this load-use pair. The loop jump also redirected fetch, which is counted separately.")],
"Branch":[
(0,0,"Pipeline","Follow the countdown","x1 starts at 3. Each loop subtracts one. BNE repeats while x1 is nonzero. A final BEQ skips two writes to x7."),
(4,2,"Pipeline","Take the backward branch","BNE compares the forwarded value 2 with zero. They differ. EX selects the loop target and asserts flushD and flushE to discard younger work."),
(5,0,"Pipeline","Refill from the target","IF is back at 0x80000004. ID and EX are bubbles. Older instructions continue toward WB. Only instructions younger than the branch are discarded."),
(12,2,"Pipeline","Observe the fall-through","The new x1 value is zero. BNE is false and fetch continues sequentially. A branch does not automatically cause a flush."),
(13,2,"Pipeline","Cancel two wrong-path writes","BEQ sees zero equal to zero. The writes of 9 and 10 to x7 are in ID and IF. Neither should reach WB. The target is 0x80000018."),
(14,0,"Pipeline","Inspect the redirect","The target ADDI is fetched. ID and EX are empty. The discarded instructions never changed the architectural register file."),
(19,4,"Pipeline","Check the surviving write","x7 stayed zero. The target incremented x6 to 1. The redirect count also includes the final jump that restarts the experiment.")],
"Memory":[
(0,0,"Memory","Read RAM by byte address","The program builds 0x123480FE in x2. Watch the eight-word RAM window starting at 0x80000100. The first store will replace its first word."),
(5,2,"Pipeline","Calculate the destination","EX adds x1 = 0x80000000 and offset 256. A word store requires a four-byte aligned address. The payload travels separately from the address."),
(6,3,"Memory","Store on the next edge","The MEM bus carries 0x123480FE and write enable is high. RAM still holds the old word until the clock commits the store."),
(7,3,"Memory","See little-endian order","Addresses +0 through +3 hold FE, 80, 34 and 12. The lowest address contains the least significant byte. LW reads the complete word back."),
(11,4,"Memory","Compare LB with LBU","Both read FE. Signed LB replicates bit 7 to give FFFFFFFE (−2) in x4. LBU fills the high bits with zeros, giving 254 in x5."),
(13,3,"Memory","Compare LH with LHU","The low halfword is 80FE. x6 holds FFFF80FE and x7 holds 000080FE. The byte store has written FE in the next word. SH now targets bytes 2 and 3."),
(14,3,"Memory","Verify byte enables","The second word is 80FE00FE. Byte 1 remains zero. SB and SH changed only their selected lanes, preserving the rest of the word.")],
"Discussion":[
(0,0,"Terminal","Trace a character","The CPU prints a banner by polling the UART. Follow a sample C from keyboard to RX, through EX and back to the terminal. Pop out the terminal to keep it beside the pipeline."),
(4447,3,"Terminal","Wait for a key","The CPU has sent the prompt. UART status is at 0x10000005. Bit 0 signals receive data. Next injects C (0x43). To try another key yourself, type here to enter manual mode."),
(4448,3,"Terminal","Receive one byte","The virtual UART accepted C. RX full is now 1. The CPU must observe the status flag before reading the data register. The terminal never writes a CPU register directly."),
(4462,3,"Pipeline","Read the UART data register","LBU is reading 0x10000000 in MEM. The read returns 0x43. The next edge consumes the byte and clears RX full. WB will commit it to s1 (x9)."),
(4464,4,"Terminal","Inspect the character","x9 now contains 67. For hex, the program extracts nibbles 4 and 3. For binary, it shifts each bit down and masks with 1, then adds ASCII 48."),
(4481,3,"Terminal","Echo through TX","The program polled status bit 5 and stored C to the UART. The simulated transmitter delivered it to this terminal. The following output is computed by the CPU."),
(5109,3,"Terminal","Read the conversion","C is 0x43 or 01000011. Try 7, then Enter to replay. Typing continues from here in manual mode. The detached terminal shares this same UART and clock.")],
"GPIO":[
(0,0,"GPIO","Connect switches to software","The GPIO peripheral has separate input and output words. Switches start at 0x55. The LEDs start at zero because the program has not written the output yet."),
(5,3,"GPIO","Read the input word","LW accesses 0x10010004. It samples the switches into x2. Bits 9 and 8 choose the program mode. Both are clear, so the program mirrors the low byte."),
(12,3,"GPIO","Watch the pending store","The program masked x2 with 255. SW now presents 0x55 at output address 0x10010000. A wire does not directly connect these switches to the LEDs."),
(13,4,"GPIO","Commit the LED pattern","Alternating LEDs are on. Next changes the switches to 0xA5 without advancing time. Watch why the LEDs do not immediately follow."),
(13,3,"GPIO","Separate inputs from outputs","The switches now read A5 while the LEDs still read 55. The CPU needs to poll again, choose a mode, mask the value and execute another store."),
(24,3,"GPIO","Drive the board yourself","The new output is A5. Click a switch to try another pattern, or choose Counter or Chase. The assembly loop computes each update. Next write stops just before a store commits.")],
"Timer":[
(0,0,"Timer","Interrupt a running loop","The main loop counts in x8. A one-shot timer interrupt will increment x7. Watch how the CPU saves its place and safely retries the interrupted instruction."),
(5,2,"Timer","Install the handler","The program wrote the handler address to mtvec. A machine trap redirects fetch to that address. The global interrupt enable is still clear."),
(10,3,"Timer","Set a 64-bit deadline","Two word stores set mtimecmp to 40. mtime advances once per simulated clock. The request becomes active when mtime reaches or exceeds the compare value."),
(12,2,"Timer","Enable both gates","mie.MTIE enables the timer source. mstatus.MIE enables machine interrupts globally. The CPU can now accept the request at a valid EX instruction."),
(40,2,"Timer","Take the interrupt","mtime has reached 40. The timer interrupt preempts the ADDI in EX. Its result must not commit. The trap redirects the next fetch to mtvec."),
(41,0,"Timer","Save the return address","mepc holds 0x80000028. mcause = 80000007 marks a machine timer interrupt. The CPU saves MIE in MPIE and clears MIE to prevent nested delivery."),
(48,2,"Timer","Acknowledge and return","x7 now counts one handler entry. A store in MEM moves the deadline far ahead as MRET executes. MRET selects mepc and restores the saved enable state."),
(49,0,"Timer","Retry the interrupted ADDI","IRQ is clear. Fetch resumes at mepc. The interrupted instruction was suppressed on entry and must execute exactly once after returning."),
(54,4,"Timer","Verify resumed execution","x8 has advanced from 7 to 8. x7 remains 1. The old mcause and mepc remain readable even though the timer request is no longer asserted.")],
"MiniOS":[
(0,0,"Terminal","Boot a real kernel","MiniOS starts at the same reset address as the small programs. Startup initializes RAM, installs a trap handler and builds task contexts. The terminal receives kernel output over UART."),
(123575,3,"Tasks","Select the first task","The scheduler stored the probe-a task pointer in RAM. This view follows the running pointer in this specific kernel build. The initial selection starts the scheduling history."),
(223483,2,"Timer","Preempt the first probe","A timer trap is active in EX. On entry the hardware records mepc and mcause. Kernel assembly then saves registers so another task can use the processor."),
(224145,3,"Tasks","Observe the next selection","The kernel tick counter is now 1. The scheduler selected probe-b. A change in the running pointer identifies a selection, before context restore completes."),
(324144,3,"Tasks","Schedule the shell","The next timer tick lets the scheduler select the shell. Tasks share the core and RAM, each with a saved execution context. Watch the selection history below."),
(858124,3,"Terminal","Use the operating system","The C7> prompt arrived over UART. Type help and press Enter. In manual mode, open Tasks to watch scheduling or use Next interrupt to catch the kernel in action.")]
}

