module StoreUnit(
	input wire [31:0] old_W,
	input wire [31:0] rs2,
	input wire [1:0] sel,
	input wire [2:0] funct3,
	output reg [31:0] new_W
);

localparam [1:0] BYTE = 2'b00,
				 HALF = 2'b01,
				 WORD = 2'b10;

always @(*) begin
	case(funct3[1:0])
		BYTE: case(sel)
				2'b00: new_W = {old_W[31:8], rs2[7:0]};
				2'b01: new_W = {old_W[31:16], rs2[7:0], old_W[7:0]};
				2'b10: new_W = {old_W[31:24], rs2[7:0], old_W[15:0]};
				2'b11: new_W = {rs2[7:0], old_W[23:0]};
				default: new_W = 32'b0;
			  endcase
		HALF: case(sel[1])
				1'b0: new_W = {old_W[31:16], rs2[15:0]};
				1'b1: new_W = {rs2[15:0], old_W[15:0]};
				default: new_W = 32'b0;
			  endcase
		WORD: new_W = rs2;
		2'b11: new_W = rs2;		// WORD as well
		default: new_W = 32'b0;
	endcase
end

endmodule