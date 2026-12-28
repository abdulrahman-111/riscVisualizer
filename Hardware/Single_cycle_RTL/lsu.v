module LSU(
	input wire clk,
	input wire MemRead,
	input wire MemWrite,
	input wire [2:0] funct3,
	input wire [31:0] Address,
	input wire [31:0] WriteData,
	output wire [31:0] ReadData
);

wire [1:0] sel = Address[1:0];
wire [31:0] mem_read_data;
wire [31:0] mem_write_data;

StoreUnit su(
	.old_W(mem_read_data),
	.rs2(WriteData),
	.sel(sel),
	.funct3(funct3),
	.new_W(mem_write_data)
);

LoadUnit lu(
	.W(mem_read_data),
	.sel(sel),
	.funct3(funct3),
	.W_out(ReadData)
);

DataMemory dmem(
	.clk(clk),
	.MemRead(MemRead),
	.MemWrite(MemWrite),
	.Address(Address),
	.WriteData(mem_write_data),
	.ReadData(mem_read_data)
);

endmodule