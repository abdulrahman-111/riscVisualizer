// F -> D. An invalid entry is a bubble with all controls cleared.
module if_id (
    input wire clk, reset,
    input wire enable,
    input wire flush,
    input wire validF,
    input wire [31:0] pcF,
    input wire [31:0] pc4F,
    input wire [31:0] instrF,
    output reg validD,
    output reg [31:0] pcD,
    output reg [31:0] pc4D,
    output reg [31:0] instrD
);
    task clear_stage;
        begin
            validD <= 1'b0;
            pcD <= 32'b0;
            pc4D <= 32'b0;
            instrD <= 32'b0;
        end
    endtask

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            clear_stage;
        end else if (flush || (enable && !validF)) begin
            clear_stage;
        end else if (enable) begin
            validD <= validF;
            pcD <= pcF;
            pc4D <= pc4F;
            instrD <= instrF;
        end
    end
endmodule
