module RegisterFile(
	input wire clk,
	input wire reset,
	input wire [31:0] Data,
	input wire RegWrite,
	input wire [4:0] RW,
	input wire [4:0] RA,
	input wire [4:0] RB,
	output reg [31:0] rs1,
	output reg [31:0] rs2
);

reg [31:0] RegArray [0:31];
integer i;

always @(posedge clk or posedge reset) begin
	if(reset) begin
		for(i=0 ; i<32 ; i=i+1) begin
			RegArray[i] <= 32'b0;
		end
	end
	else if(RegWrite && RW != 5'b0) begin
		RegArray[RW] <= Data;  
	end
end

// WB and ID share a rising edge. Bypass pending writes before ID/EX samples.
wire bypass = RegWrite && RW != 0 && !reset;
always @(*) begin
    rs1 = (reset || RA == 0) ? 32'b0 :
          (bypass && RW == RA) ? Data : RegArray[RA];
    rs2 = (reset || RB == 0) ? 32'b0 :
          (bypass && RW == RB) ? Data : RegArray[RB];
end

endmodule
