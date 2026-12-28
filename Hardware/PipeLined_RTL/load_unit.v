module LoadUnit(
	input wire [31:0] W,
	input wire [2:0] funct3,
	input wire [1:0] sel,
	output reg [31:0] W_out
);

wire [7:0] selected_byte = (sel == 2'b00) ? W[7:0] :
						   (sel == 2'b01) ? W[15:8] :
						   (sel == 2'b10) ? W[23:16] : W[31:24];

wire [15:0] selected_half = (sel[1] == 1'b0) ? W[15:0] : W[31:16];

localparam SIGNED_BYTE = 3'b000,
		   SIGNED_HALF_WORD = 3'b001,
		   SIGNED_WORD = 3'b010,
		   UNSIGNED_BYTE = 3'b100,
		   UNSIGNED_HALF_WORD = 3'b101,
		   UNSIGNED_WORD = 3'b110;

always @(*) begin
	case(funct3)
		SIGNED_BYTE: W_out = {{24{selected_byte[7]}}, selected_byte};
		SIGNED_HALF_WORD: W_out = {{16{selected_half[15]}}, selected_half};
		SIGNED_WORD: W_out = W;
		3'b011: W_out = W; 			// SIGNED_WORD as well
		UNSIGNED_BYTE: W_out = {24'b0, selected_byte};
		UNSIGNED_HALF_WORD: W_out = {16'b0, selected_half};
		UNSIGNED_WORD: W_out = W;
		3'b111: W_out = W;			// UNSIGNED_WORD as well
		default: W_out = 32'b0;
	endcase
end

endmodule