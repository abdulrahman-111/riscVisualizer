`timescale 1ns/1ps

// Simulation-only code. This is NOT part of the FPGA hardware.
module alu_tb;
    reg [1023:0] waveform;
    reg  [31:0] op1;
    reg  [31:0] op2;
    reg  [3:0]  alu_op;
    wire [31:0] result;
    wire        zero;
    integer tests;
    integer failures;

    // dut means "device under test". Named connections avoid port-order bugs.
    alu dut (
        .op1(op1),
        .op2(op2),
        .alu_op(alu_op),
        .result(result),
        .zero(zero)
    );

    // A reusable simulation procedure: apply inputs, wait, check outputs.
    task check;
        input [3:0] operation;
        input [31:0] a;
        input [31:0] b;
        input [31:0] expected;
        begin
            alu_op = operation;
            op1 = a;
            op2 = b;
            #1; // Let simulated combinational logic settle; not a CPU cycle.
            tests = tests + 1;
            // !== also flags unexpected X (unknown) or Z (high impedance).
            if ((result !== expected) || (zero !== (expected == 32'd0))) begin
                failures = failures + 1;
                $display("FAIL op=%h a=%h b=%h expected=%h got=%h zero=%b",
                         operation, a, b, expected, result, zero);
            end
        end
    endtask

    initial begin
        tests = 0;
        failures = 0;
        if ($value$plusargs("vcd=%s", waveform)) begin
            $dumpfile(waveform);
            $dumpvars(0, alu_tb);
        end

        check(4'h0, 32'hf0f0_00ff, 32'h0ff0_0f0f, 32'h00f0_000f);
        check(4'h1, 32'hf0f0_00ff, 32'h0ff0_0f0f, 32'hfff0_0fff);
        check(4'h2, 32'd5, 32'd10, 32'd15);
        check(4'h2, 32'hffff_ffff, 32'd1, 32'd0); // 32-bit wraparound
        check(4'h6, 32'd5, 32'd10, 32'hffff_fffb); // -5
        check(4'h6, 32'd15, 32'd15, 32'd0);
        check(4'h7, 32'hffff_ffff, 32'd1, 32'd1); // signed: -1 < 1
        check(4'h7, 32'd1, 32'hffff_ffff, 32'd0);
        check(4'h7, 32'h8000_0000, 32'h7fff_ffff, 32'd1);
        check(4'h8, 32'hf0f0_00ff, 32'h0ff0_0f0f, 32'hff00_0ff0);
        check(4'h9, 32'hffff_ffff, 32'd1, 32'd0); // unsigned comparison
        check(4'h9, 32'd1, 32'hffff_ffff, 32'd1);
        check(4'h9, 32'd7, 32'd7, 32'd0);
        check(4'ha, 32'h8000_0000, 32'd1, 32'hc000_0000);
        check(4'ha, 32'h8000_0000, 32'd31, 32'hffff_ffff);
        check(4'ha, 32'd8, 32'd1, 32'd4);
        check(4'he, 32'h8000_0000, 32'd1, 32'h4000_0000);
        check(4'he, 32'h8000_0000, 32'd31, 32'd1);
        check(4'hf, 32'd1, 32'd31, 32'h8000_0000);
        check(4'hf, 32'h8000_0000, 32'd1, 32'd0);
        check(4'hf, 32'd1, 32'd32, 32'd1); // low five bits: shift by 0
        check(4'hf, 32'd1, 32'd33, 32'd2); // low five bits: shift by 1
        check(4'h3, 32'd123, 32'd456, 32'd0); // unused code fallback

        // op1/op2 remain unchanged: changing only the select must update result.
        check(4'h2, 32'd5, 32'd10, 32'd15);
        check(4'h6, 32'd5, 32'd10, 32'hffff_fffb);

        if (failures == 0)
            $display("PASS: all %0d ALU checks passed", tests);
        else
            $fatal(1,"FAIL: %0d of %0d ALU checks failed", failures, tests);
        $finish;
    end
endmodule
