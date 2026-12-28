// Shared self-checking assertions; case inequality catches X/Z values too.
integer checks = 0;
`define CHECK_EQ(actual, expected) \
    begin \
        checks = checks + 1; \
        if ((actual) !== (expected)) \
            $fatal(1, "%s:%0d expected=%h actual=%h", `__FILE__, `__LINE__, (expected), (actual)); \
    end
reg [1023:0] waveform;
initial begin
    if ($value$plusargs("vcd=%s", waveform)) begin
        $dumpfile(waveform);
        $dumpvars(0);
    end
end
initial begin
    #100000;
    $fatal(1, "Testbench timeout");
end
