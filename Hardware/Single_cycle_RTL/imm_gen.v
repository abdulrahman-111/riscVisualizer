module ImmGen (
	input wire [31:0] Instruction,
	input wire [2:0] ImmSrc,
	output reg  [31:0] ImmOut
);

localparam [2:0] I_type = 3'h0,
				 S_type = 3'h1,
				 B_type = 3'h2,
				 U_type = 3'h3,
				 J_type = 3'h4;

always @(*) begin
	case(ImmSrc)
		I_type: ImmOut = {{20{Instruction[31]}}, Instruction[31:20]};
		S_type: ImmOut = {{20{Instruction[31]}}, Instruction[31:25], Instruction[11:7]};
		B_type: ImmOut = {{19{Instruction[31]}}, Instruction[31], Instruction[7], Instruction[30:25], Instruction[11:8], 1'b0};
		U_type: ImmOut = {Instruction[31:12], 12'b0};
		J_type: ImmOut = {{11{Instruction[31]}}, Instruction[31], Instruction[19:12], Instruction[20], Instruction[30:21], 1'b0};
		default: ImmOut = 32'b0;
	endcase
end

endmodule