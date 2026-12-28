# Start from Hardware/SoC with no simulation open.
set tb soc_tb
if {[info exists 1]} {set tb $1}
if {$tb ni {soc_tb soc_pipeline_tb minios_tb}} {error "Choose soc_tb, soc_pipeline_tb or minios_tb"}
if {$tb eq "minios_tb" && ![file exists testbenches/trace.hex]} {
    error "Restore testbenches/trace.hex from Git"
}
if {![file exists rtl.f]} {error "Change directory to Hardware/SoC first"}
file mkdir build
if {![file isdirectory build/work]} {vlib build/work}
vlog -work build/work -sv +incdir+../PipeLined_RTL/testbenches -f rtl.f testbenches/$tb.v
vsim -lib build/work -wlf build/$tb.wlf -onfinish stop -voptargs=+acc $tb
set top sim:/$tb
set board $top/dut
if {$tb eq "soc_pipeline_tb"} {set board $top/board}
proc signals {base group names} {
    foreach name $names {
        add wave -group $group -radix hexadecimal -label [file tail $name] $base/$name
    }
}
if {![batch_mode]} {view wave}
signals $top Clock {clk reset}
signals $board/core IF {pcF instrF pcWrite}
signals $board/core ID {validD pcD instrD data1D data2D}
signals $board/core EX {validE pcE instrE operandAE operandBE aluResultE redirectE targetE}
signals $board/core MEM {validM aluResultM storeDataM readDataM busRead busWrite}
signals $board/core WB {validW regWriteW rdW resultW}
signals $board/core Hazards {flushD flushE ifIdWrite}
signals $board/core Traps {trapE retE priv/mtvec priv/mepc priv/mcause priv/mtval priv/mscratch priv/mie priv/mpie priv/mtie}
signals $board Timer {ticks/mtime ticks/mtimecmp timer_irq}
signals $board Bus {ram gpio uart timer addr wdata rdata rd wr}
signals $board Console {tx_valid tx_ready tx_data rx_valid rx_ready rx_data gpio_in gpio_out}
if {$tb eq "minios_tb"} {
    signals $top Profile {cycles retired stalls redirects interrupts irqCycle accepted entry dispatch handler scheduler restore}
}
run -all
if {![batch_mode]} {wave zoom full}
