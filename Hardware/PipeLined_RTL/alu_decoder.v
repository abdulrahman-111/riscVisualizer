module alu_decoder(
    input  wire [1:0] AluOP,
    input  wire [2:0] Funct3,
    input  wire [6:0] Funct7,

    output reg [3:0] ALUcontrol
);



always @(*) begin
    case (AluOP)
        2'b00: ALUcontrol = 4'h2; // ADD
        2'b01: ALUcontrol = 4'h6; // SUB

        2'b10: begin
            case (Funct3)
                3'b000: ALUcontrol = (Funct7 == 7'h20)
                                    ? 4'h6 : 4'h2;
                3'b001: ALUcontrol = 4'hf; // SLL
                3'b010: ALUcontrol = 4'h7; // SLT
                3'b011: ALUcontrol = 4'h9; // SLTU
                3'b100: ALUcontrol = 4'h8; // XOR
                3'b101: ALUcontrol = Funct7[5]
                                    ? 4'ha : 4'he; // SRA/SRL
                3'b110: ALUcontrol = 4'h1; // OR
                3'b111: ALUcontrol = 4'h0; // AND

                default: ALUcontrol = 4'h0;
            endcase
        end

        default: ALUcontrol = 4'h0;
    endcase
end

endmodule