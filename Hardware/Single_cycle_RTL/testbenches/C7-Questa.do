# Questa Transcript: do C7-Questa.do [bench|all]
# Run with no simulation loaded. The default is cpu_smoke_tb.
set choice cpu_smoke_tb
if {[info exists 1]} {set choice $1}

# Questa 2021.1 may return the simulator executable for [info script].
# Accept launch from this design, its testbenches/build, Hardware or C7.
set root ""
foreach candidate [list [file dirname [info script]]/.. [pwd] [pwd]/.. [pwd]/Single_cycle_RTL [pwd]/Hardware/Single_cycle_RTL {D:/GitHub Repos/UNI_PROJECTS/OS_CA/C7/Hardware/Single_cycle_RTL}] {
    set candidate [file normalize $candidate]
    if {[file tail $candidate] eq "Single_cycle_RTL" && [file exists "$candidate/testbenches/C7-Questa.do"]} {
        set root $candidate
        break
    }
}
if {$root eq ""} {error "Run this script from Single_cycle_RTL/testbenches."}
set available {}
set benchFiles {}
foreach f [lsort [glob -directory "$root/testbenches" *_tb.v]] {
    lappend available [file rootname [file tail $f]]
    lappend benchFiles $f
}
if {$choice ne "all" && $choice ni $available} {
    error "Unknown Single_cycle_RTL bench $choice. Choose all or one of: $available"
}
file mkdir "$root/build"
cd "$root/build"
puts "Running Single_cycle_RTL - $choice in [pwd]"
file copy -force ../test.hex .
if {![file isdirectory work]} {vlib work}
vlog -sv +incdir+../testbenches {*}[glob ../*.v] {*}$benchFiles

# Use short labels in the Wave window while retaining the full signal paths.
proc c7_wave {base group radix signals} {
    foreach signal $signals {
        add wave -group $group -radix $radix -label [file tail $signal] $base/$signal
    }
}

if {$choice eq "all"} {
    foreach tb $available {
        vsim -onfinish stop -voptargs=+acc work.$tb
        run -all
        quit -sim
    }
} else {
    vsim -onfinish stop -voptargs=+acc work.$choice
    if {![batch_mode]} {view wave}
    if {[string match cpu_* $choice]} {
        # Functional groups in the single-cycle datapath.
        set cpu sim:/$choice/dut
        c7_wave sim:/$choice {Clock and Reset} binary {clk reset}

        c7_wave $cpu {IF - Instruction Fetch} hexadecimal {PC PCplus_four instruction PCTarget TargetPC}
        c7_wave $cpu {IF - Instruction Fetch} binary {redirect}

        c7_wave $cpu {ID - Instruction Decode} binary {opcode funct3 funct7}
        c7_wave $cpu {ID - Instruction Decode} unsigned {rs1_addr rs2_addr rd}
        c7_wave $cpu {ID - Instruction Decode} hexadecimal {rs1 rs2 ImmOut}

        c7_wave $cpu {Control Signals} binary {
            RegWrite ALUaSrc ALUSrc ALUop ImmSrc MemRead MemWrite ResultSrc branch Jump JALR
        }

        c7_wave $cpu {EX - Execute} hexadecimal {SrcA SrcB}
        c7_wave $cpu {EX - Execute} binary {ALUcontrol}
        c7_wave $cpu {EX - Execute} hexadecimal {ALUResult}
        c7_wave $cpu {EX - Execute} binary {zero BranchResult}

        # Show actual LSU enables (MemWrite is gated by reset) and RAM word data.
        c7_wave $cpu/lsu_inst {MEM - Data Memory} binary {MemRead MemWrite funct3 sel}
        c7_wave $cpu/lsu_inst {MEM - Data Memory} hexadecimal {
            Address WriteData mem_write_data mem_read_data ReadData
        }

        c7_wave $cpu {WB - Writeback} binary {RegWrite ResultSrc}
        c7_wave $cpu {WB - Writeback} unsigned {rd}
        c7_wave $cpu {WB - Writeback} hexadecimal {Result}
    } else {
        add wave sim:/$choice/*
    }
    run -all
    if {![batch_mode]} {wave zoom full}
}
