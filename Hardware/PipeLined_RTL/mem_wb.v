// M -> W. An invalid entry is a bubble with all controls cleared.
module mem_wb (
    input wire clk, reset,
    input wire validM,
    input wire [31:0] pc4M,
    input wire [31:0] aluResultM,
    input wire [31:0] readDataM,
    input wire [4:0] rdM,
    input wire [1:0] resultSrcM,
    input wire regWriteM,
    output reg validW,
    output reg [31:0] pc4W,
    output reg [31:0] aluResultW,
    output reg [31:0] readDataW,
    output reg [4:0] rdW,
    output reg [1:0] resultSrcW,
    output reg regWriteW
);
    task clear_stage;
        begin
            validW <= 1'b0;
            pc4W <= 32'b0;
            aluResultW <= 32'b0;
            readDataW <= 32'b0;
            rdW <= 5'b0;
            resultSrcW <= 2'b0;
            regWriteW <= 1'b0;
        end
    endtask

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            clear_stage;
        end else if (!validM) begin
            clear_stage;
        end else begin
            validW <= validM;
            pc4W <= pc4M;
            aluResultW <= aluResultM;
            readDataW <= readDataM;
            rdW <= rdM;
            resultSrcW <= resultSrcM;
            regWriteW <= regWriteM;
        end
    end
endmodule
