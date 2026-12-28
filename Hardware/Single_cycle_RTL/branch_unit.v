module BranchUnit (
	input wire [31:0] Data1,
	input wire [31:0] Data2,
	input wire [2:0]  BranchSelect,
	output reg		  result
);

localparam [2:0] beq = 3'h0,
				 bne = 3'h1,
				 blt = 3'h4,
				 bge = 3'h5,
				 bltu = 3'h6,
				 bgeu = 3'h7;

always @(*) begin
	case(BranchSelect)
		beq: result = ($signed(Data1) == $signed(Data2));
		bne: result = ($signed(Data1) != $signed(Data2));
		blt: result = ($signed(Data1) < $signed(Data2));
		bge: result = ($signed(Data1) >= $signed(Data2));
		bltu: result = Data1 < Data2;
		bgeu: result = Data1 >= Data2;
		default: result = 1'b0;
	endcase
end

endmodule