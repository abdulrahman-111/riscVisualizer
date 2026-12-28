module CPU(
	input wire clk,
	input wire reset
);

// Instruction Fetch Wires
wire [31:0] TargetPC;
wire  		redirect;
wire [31:0] PC;
wire [31:0] PCplus_four;
wire [31:0] instruction;






pC pC_inst(
	.clk(clk),
	.reset(reset),
	.TargetPC(TargetPC),
	.redirect(redirect),
	.PCWrite(1'b1),
	.PC(PC),
	.PCplus_four(PCplus_four)
);

imem imem_inst(
	.pc(PC),
	.instruction(instruction)
);




wire [6:0] opcode   = instruction[6:0];
wire [4:0] rd       = instruction[11:7];
wire [2:0] funct3   = instruction[14:12];
wire [4:0] rs1_addr = instruction[19:15];
wire [4:0] rs2_addr = instruction[24:20];
wire [6:0] funct7   = instruction[31:25];

wire RegWrite, ALUSrc, MemWrite, MemRead;
wire branch, Jump, JALR;
wire zero, BranchResult;

wire [1:0] ALUaSrc, ResultSrc, ALUop;
wire [2:0] ImmSrc;
wire [3:0] ALUcontrol;

wire [31:0] rs1, rs2, Result, ImmOut;
wire [31:0] SrcA, SrcB, ALUResult, ReadData;


control_unit cu(
    .opcode(opcode),
    .RegWrite(RegWrite),
    .ALUaSrc(ALUaSrc),
    .ALUSrc(ALUSrc),
    .MemWrite(MemWrite),
    .MemRead(MemRead),
    .ResultSrc(ResultSrc),
    .branch(branch),
    .ALUop(ALUop),
    .Jump(Jump),
    .JALR(JALR),
    .ImmSrc(ImmSrc)
);

RegisterFile rf(
    .clk(clk),
    .reset(reset),
    .Data(Result),
    .RegWrite(RegWrite),
    .RW(rd),
    .RA(rs1_addr),
    .RB(rs2_addr),
    .rs1(rs1),
    .rs2(rs2)
);

ImmGen ig(
    .Instruction(instruction),
    .ImmSrc(ImmSrc),
    .ImmOut(ImmOut)
);

assign SrcA = (ALUaSrc == 2'b01) ? PC :
              (ALUaSrc == 2'b10) ? 32'b0 :
              rs1;

assign SrcB = ALUSrc ? ImmOut : rs2;

alu_decoder ad(
    .AluOP(ALUop),
    .Funct3(funct3),
    .Funct7((opcode == 7'h13 && funct3 == 3'b000)
            ? 7'b0 : funct7),
    .ALUcontrol(ALUcontrol)
);

alu alu_inst(
    .op1(SrcA),
    .op2(SrcB),
    .alu_op(ALUcontrol),
    .result(ALUResult),
    .zero(zero)
);

BranchUnit bu(
    .Data1(rs1),
    .Data2(rs2),
    .BranchSelect(funct3),
    .result(BranchResult)
);

LSU lsu_inst(
    .clk(clk),
    .MemRead(MemRead),
    .MemWrite(MemWrite && !reset),
    .funct3(funct3),
    .Address(ALUResult),
    .WriteData(rs2),
    .ReadData(ReadData)
);

assign Result = (ResultSrc == 2'b01) ? ReadData :
                (ResultSrc == 2'b10) ? PCplus_four :
                ALUResult;

wire [31:0] PCTarget;

assign PCTarget = PC + ImmOut;

assign TargetPC = JALR ?
                  {ALUResult[31:1], 1'b0} :
                  PCTarget;

assign redirect = Jump || (branch && BranchResult);


endmodule