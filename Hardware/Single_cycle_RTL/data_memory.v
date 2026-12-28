module DataMemory(
	input wire clk,
	input wire MemRead,
	input wire MemWrite,
	input wire [31:0] Address,
	input wire [31:0] WriteData,
	output reg [31:0] ReadData
);

reg [31:0] RAM [0:1023];

wire [9:0] idx = Address[11:2];

always @(*) begin
	if(MemRead || MemWrite) begin
		ReadData = RAM[idx];
	end
	else begin
		ReadData = 32'b0;
	end
end

always @(posedge clk) begin
	if(MemWrite) begin
		RAM[idx] <= WriteData;
	end
end

endmodule