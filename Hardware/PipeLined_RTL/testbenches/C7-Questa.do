# Questa Transcript: do C7-Questa.do [bench|all]
# Run with no simulation loaded. The default is cpu_smoke_tb.
set choice cpu_smoke_tb
if {[info exists 1]} {set choice $1}

# Questa 2021.1 may return the simulator executable for [info script].
# Accept launch from this design, its testbenches/build, Hardware or C7.
set root ""
foreach candidate [list [file dirname [info script]]/.. [pwd] [pwd]/.. [pwd]/PipeLined_RTL [pwd]/Hardware/PipeLined_RTL {D:/GitHub Repos/UNI_PROJECTS/OS_CA/C7/Hardware/PipeLined_RTL}] {
    set candidate [file normalize $candidate]
    if {[file tail $candidate] eq "PipeLined_RTL" && [file exists "$candidate/testbenches/C7-Questa.do"]} {
        set root $candidate
        break
    }
}
if {$root eq ""} {error "Run this script from PipeLined_RTL/testbenches."}
set available {}
set benchFiles {}
foreach f [lsort [glob -directory "$root/testbenches" *_tb.v]] {
    lappend available [file rootname [file tail $f]]
    lappend benchFiles $f
}
if {$choice ne "all" && $choice ni $available} {
    error "Unknown PipeLined_RTL bench $choice. Choose all or one of: $available"
}
file mkdir "$root/build"
cd "$root/build"
puts "Running PipeLined_RTL - $choice in [pwd]"
file copy -force ../test.hex .
if {![file isdirectory work]} {vlib work}
# Keep component tests runnable independent of the CPU top level.
set sources [glob ../*.v]
if {$choice ne "all" && ![string match cpu_* $choice]} {
    set sources [lsearch -all -inline -not -exact $sources ../cpu.v]
    set benchFiles [list "$root/testbenches/$choice.v"]
}
vlog -sv +incdir+../testbenches {*}$sources {*}$benchFiles

proc pipeline_wave {base group radix names} {
    foreach name $names {
        add wave -group $group -label [file tail $name] -radix $radix $base/$name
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
        set cpu sim:/$choice/dut
        pipeline_wave sim:/$choice {Clock and Reset} binary {clk reset}
        pipeline_wave $cpu {IF - Fetch} hexadecimal {pcF pc4F instrF}
        pipeline_wave $cpu {IF - Fetch} binary {pcWrite}

        pipeline_wave $cpu {ID - Decode} binary {validD}
        pipeline_wave $cpu {ID - Decode} hexadecimal {pcD pc4D instrD}
        pipeline_wave $cpu {ID - Decode} binary {opcodeD funct3D funct7D}
        pipeline_wave $cpu {ID - Decode} unsigned {rs1D rs2D rdD}
        pipeline_wave $cpu {ID - Decode} hexadecimal {data1D data2D immD}
        pipeline_wave $cpu {ID - Control} binary {
            aluOpD aluControlD aluASrcD aluSrcD immSrcD branchD jumpD jalrD
            memReadD memWriteD resultSrcD regWriteD
        }

        pipeline_wave $cpu {EX - Execute} binary {validE}
        pipeline_wave $cpu {EX - Execute} hexadecimal {pcE pc4E immE}
        pipeline_wave $cpu {EX - Execute} unsigned {rs1E rs2E rdE}
        pipeline_wave $cpu {EX - Execute} binary {funct3E aluASrcE aluSrcE aluControlE}
        pipeline_wave $cpu {EX - Execute} hexadecimal {srcAE srcBE aluResultE storeDataE}
        pipeline_wave $cpu {EX - Execute} binary {
            zeroE branchE jumpE jalrE branchResultE redirectE memReadE memWriteE resultSrcE regWriteE
        }
        pipeline_wave $cpu {EX - Execute} hexadecimal {targetE}

        pipeline_wave $cpu {MEM - Memory} binary {validM memReadM memWriteM funct3M resultSrcM regWriteM}
        pipeline_wave $cpu {MEM - Memory} unsigned {rdM}
        pipeline_wave $cpu {MEM - Memory} hexadecimal {pc4M aluResultM storeDataM readDataM}
        pipeline_wave $cpu/lsu_inst {MEM - Memory} binary {MemRead MemWrite sel}
        pipeline_wave $cpu/lsu_inst {MEM - Memory} hexadecimal {mem_write_data mem_read_data}

        pipeline_wave $cpu {WB - Writeback} binary {validW regWriteW resultSrcW rf/RegWrite}
        pipeline_wave $cpu {WB - Writeback} unsigned {rdW}
        pipeline_wave $cpu {WB - Writeback} hexadecimal {pc4W aluResultW readDataW resultW}

        pipeline_wave $cpu Forwarding unsigned {rs1E rs2E rdM rdW}
        pipeline_wave $cpu Forwarding hexadecimal {data1E data2E aluResultM resultW operandAE operandBE}
        pipeline_wave $cpu Hazards binary {
            hazards/loadUse pcWrite ifIdWrite flushD flushE redirectE validD validE validM validW
        }
        pipeline_wave $cpu Hazards hexadecimal {pcF pcD pcE targetE}
    } elseif {$choice eq "fetch_tb"} {
        add wave -group Clock sim:/fetch_tb/clk sim:/fetch_tb/reset
        add wave -group IF -radix hexadecimal sim:/fetch_tb/pcF sim:/fetch_tb/pc4F sim:/fetch_tb/instrF
        add wave -group ID sim:/fetch_tb/validD
        add wave -group ID -radix hexadecimal sim:/fetch_tb/pcD sim:/fetch_tb/pc4D sim:/fetch_tb/instrD
        foreach signal {memReadE redirectE pcWrite ifIdWrite flushD flushE} {
            add wave -group Hazards sim:/fetch_tb/$signal
        }
    } else {
        add wave -group {Testbench} sim:/$choice/*
        add wave -group {DUT} -r sim:/$choice/dut/*
    }
    run -all
    if {![batch_mode]} {wave zoom full}
}
