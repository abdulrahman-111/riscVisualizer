// C7 pipeline with a unified memory bus and precise machine-mode traps.
module c7_core(
    input wire clk, reset, timer_irq, timerWrite,
    output reg [31:0] pcF,
    input wire [31:0] instrF, readDataM,
    output wire [31:0] aluResultM,storeDataM,
    output wire [2:0] funct3M,
    output wire busRead,busWrite
);

// Instruction Fetch Stage

wire [31:0] pc4F;

// Redirect signals from Execute Stage

wire [31:0] targetE;
wire redirectE;

// Hazard control signals
wire pcWrite;
wire ifIdWrite;
wire flushD;
wire flushE;

// IF/ID Pipeline Register Outputs
wire [31:0] pcD;
wire [31:0] pc4D;
wire [31:0] instrD;

wire validD;

// Instruction fields
wire [6:0] opcodeD = instrD[6:0];
wire [4:0] rdD     = instrD[11:7];
wire [2:0] funct3D = instrD[14:12];
wire [4:0] rs1D    = instrD[19:15];
wire [4:0] rs2D    = instrD[24:20];
wire [6:0] funct7D = instrD[31:25];

// Register file outputs
wire [31:0] data1D;
wire [31:0] data2D;

// Immediate generator
wire [31:0] immD;

// Control signals
wire [2:0] immSrcD;
wire [1:0] aluOpD;
wire [1:0] aluASrcD;
wire [1:0] resultSrcD;
wire [3:0] aluControlD;

wire aluSrcD;
wire branchD;
wire jumpD;
wire jalrD;
wire memReadD;
wire memWriteD;
wire regWriteD;

// 3. EXECUTE STAGE WIRES (EX)

// ID/EX pipeline register outputs
wire validE;

wire [31:0] pcE;
wire [31:0] pc4E;

wire [31:0] data1E;
wire [31:0] data2E;
wire [31:0] immE;

wire [4:0] rs1E;
wire [4:0] rs2E;
wire [4:0] rdE;

wire [2:0] funct3E;

// Control signals
wire [3:0] aluControlE;
wire [1:0] aluASrcE;
wire [1:0] resultSrcE;

wire aluSrcE;
wire branchE;
wire jumpE;
wire jalrE;
wire memReadE;
wire memWriteE;
wire regWriteE;

// Forwarding unit outputs
wire [31:0] operandAE;
wire [31:0] operandBE;

// ALU inputs
wire [31:0] srcAE;
wire [31:0] srcBE;

// ALU outputs
wire [31:0] aluResultE;
wire zeroE;

// Branch unit output
wire branchResultE;

// Store data
wire [31:0] storeDataE;

// 4. MEMORY STAGE WIRES (MEM)

// EX/MEM pipeline register outputs
wire validM;

wire [31:0] pc4M;

wire [4:0] rdM;

// Control signals
wire [1:0] resultSrcM;

wire memReadM;
wire memWriteM;
wire regWriteM;

// LSU output

// 5. WRITEBACK STAGE WIRES (WB)

// MEM/WB pipeline register outputs
wire validW;

wire [31:0] pc4W;
wire [31:0] aluResultW;
wire [31:0] readDataW;

wire [4:0] rdW;

// Control signals
wire [1:0] resultSrcW;
wire regWriteW;

// Final writeback result
wire [31:0] resultW;

assign pc4F = pcF + 4;
always @(posedge clk or posedge reset)
    if (reset) pcF <= 32'h80000000;
    else if (pcWrite) pcF <= redirectE ? targetE : pc4F;

if_id if_id_inst(
    .clk(clk),
    .reset(reset),

    .enable(ifIdWrite),
    .flush(flushD),

    // Inputs from Fetch
    .validF(1'b1),
    .pcF(pcF),
    .pc4F(pc4F),
    .instrF(instrF),

    // Outputs to Decode
    .validD(validD),
    .pcD(pcD),
    .pc4D(pc4D),
    .instrD(instrD)
);

//    STAGE 2 — INSTRUCTION DECODE
// Main Control Unit

control_unit cu(
    .opcode(opcodeD),

    .RegWrite(regWriteD),

    .ALUaSrc(aluASrcD),
    .ALUSrc(aluSrcD),

    .MemWrite(memWriteD),
    .MemRead(memReadD),

    .ResultSrc(resultSrcD),

    .branch(branchD),
    .ALUop(aluOpD),

    .Jump(jumpD),
    .JALR(jalrD),

    .ImmSrc(immSrcD)
);

// Register File
// Read from ID stage.
// Write from WB stage.

RegisterFile rf(
    .clk(clk),
    .reset(reset),

    // Writeback inputs
    .Data(resultW),
    .RegWrite(validW && regWriteW && !reset),
    .RW(rdW),

    // Decode inputs
    .RA(rs1D),
    .RB(rs2D),

    // Register values
    .rs1(data1D),
    .rs2(data2D)
);

// Immediate Generator

ImmGen ig(
    .Instruction(instrD),
    .ImmSrc(immSrcD),
    .ImmOut(immD)
);

alu_decoder ad(
    .AluOP(aluOpD),

    .Funct3(funct3D),

    // ADDI uses instruction[31:25] as immediate data
    .Funct7(
        (opcodeD == 7'h13 && funct3D == 3'b000)
        ? 7'b0 : funct7D
    ),

    .ALUcontrol(aluControlD)
);

//                  HAZARD DETECTION UNIT

// Register CSR operations read rs1 like ADDI. Immediate forms use zimm.
wire csrSourceD = opcodeD==7'h73 && !funct3D[2] && funct3D[1:0]!=0;
hazard_detection_unit hazards(
    // Decode stage
    .validD(validD),
    .opcodeD(csrSourceD ? 7'h13 : opcodeD),
    .rs1D(rs1D),
    .rs2D(rs2D),

    // Execute stage
    .validE(validE),
    .memReadE(memReadE),
    .rdE(rdE),

    // Branch and jump redirection
    .redirectE(redirectE),

    // Stall control
    .pcWrite(pcWrite),
    .ifIdWrite(ifIdWrite),

    // Flush control
    .flushD(flushD),
    .flushE(flushE)
);

//                  ID/EX PIPELINE REGISTER
// Carry the encoding alongside ID/EX for SYSTEM and legality checks.
reg [31:0] instrE;
always @(posedge clk or posedge reset)
    if (reset) instrE <= 0;
    else instrE <= (flushE || !validD) ? 32'd0 : instrD;

id_ex id_ex_inst(
    .clk(clk),
    .reset(reset),

    .flush(flushE),

    // ---------------- Inputs from Decode ----------------

    .validD(validD),

    .pcD(pcD),
    .pc4D(pc4D),

    .data1D(data1D),
    .data2D(data2D),

    .immD(immD),

    .rs1D(rs1D),
    .rs2D(rs2D),
    .rdD(rdD),

    .funct3D(funct3D),

    // Execute controls
    .aluControlD(aluControlD),
    .aluASrcD(aluASrcD),
    .aluSrcD(aluSrcD),

    .branchD(branchD),
    .jumpD(jumpD),
    .jalrD(jalrD),

    // Memory controls
    .memReadD(memReadD),
    .memWriteD(memWriteD),

    // Writeback controls
    .resultSrcD(resultSrcD),
    .regWriteD(regWriteD),

    // ---------------- Outputs to Execute ----------------

    .validE(validE),

    .pcE(pcE),
    .pc4E(pc4E),

    .data1E(data1E),
    .data2E(data2E),

    .immE(immE),

    .rs1E(rs1E),
    .rs2E(rs2E),
    .rdE(rdE),

    .funct3E(funct3E),

    // Execute controls
    .aluControlE(aluControlE),
    .aluASrcE(aluASrcE),
    .aluSrcE(aluSrcE),

    .branchE(branchE),
    .jumpE(jumpE),
    .jalrE(jalrE),

    // Memory controls
    .memReadE(memReadE),
    .memWriteE(memWriteE),

    // Writeback controls
    .resultSrcE(resultSrcE),
    .regWriteE(regWriteE)
);

//                  STAGE 3 — EXECUTE

// Forwarding Unit

forwarding_unit fwd(
    // Execute stage source registers
    .rs1E(rs1E),
    .rs2E(rs2E),

    // Original register values
    .data1E(data1E),
    .data2E(data2E),

    // Forwarding from Memory stage
    .validM(validM),
    .regWriteM(regWriteM),
    .memReadM(memReadM),

    .rdM(rdM),
    .resultSrcM(resultSrcM),

    .aluResultM(aluResultM),
    .pc4M(pc4M),

    // Forwarding from Writeback stage
    .validW(validW),
    .regWriteW(regWriteW),

    .rdW(rdW),
    .resultW(resultW),

    // Forwarded operands
    .operandAE(operandAE),
    .operandBE(operandBE)
);

// ALU Source A Multiplexer

// 00 : Register operand
// 01 : PC     (AUIPC)
// 10 : Zero   (LUI)
assign srcAE = (aluASrcE == 2'b01) ? pcE :
               (aluASrcE == 2'b10) ? 32'b0 :
               operandAE;

// ALU Source B Multiplexer
// 0 : Register operand
// 1 : Immediate
assign srcBE = aluSrcE ? immE : operandBE;

// ALU
alu alu_inst(
    .op1(srcAE),
    .op2(srcBE),

    .alu_op(aluControlE),

    .result(aluResultE),
    .zero(zeroE)
);

// Branch Comparator

BranchUnit bu(
    .Data1(operandAE),
    .Data2(operandBE),

    .BranchSelect(funct3E),

    .result(branchResultE)
);

// Branch and Jump Decision
wire takenE = jumpE || (branchE && branchResultE);
wire [31:0] normalTarget = jalrE ? {aluResultE[31:1],1'b0} : pcE + immE;
wire trapE,retE,csrE;
wire [31:0] csrValue,handler,resume;
wire fenceI = instrE[6:0]==7'h0f && instrE[14:12]==1;
machine priv(
    .clk(clk), .reset(reset), .valid(validE), .timer_irq(timer_irq),
    .timer_write(timerWrite), .pc(pcE), .insn(instrE), .rs1(operandAE),
    .addr(aluResultE), .target(normalTarget), .taken(takenE),
    .load(memReadE), .store(memWriteE), .trap(trapE), .ret(retE),
    .csr(csrE), .old(csrValue), .handler(handler), .resume(resume)
);
assign redirectE = validE && (trapE || retE || takenE || fenceI);
assign targetE = trapE ? handler : retE ? resume : fenceI ? pc4E : normalTarget;

assign storeDataE = operandBE;

//                  EX/MEM PIPELINE REGISTER

ex_mem ex_mem_inst(
    .clk(clk),
    .reset(reset),

    // ---------------- Inputs from Execute ----------------

    .validE(validE && !trapE),

    .pc4E(pc4E),

    .aluResultE(csrE ? csrValue : aluResultE),
    .storeDataE(storeDataE),

    .rdE(rdE),
    .funct3E(funct3E),

    // Memory controls
    .memReadE(memReadE),
    .memWriteE(memWriteE),

    // Writeback controls
    .resultSrcE(resultSrcE),
    .regWriteE(regWriteE || csrE),

    // ---------------- Outputs to Memory ----------------

    .validM(validM),

    .pc4M(pc4M),

    .aluResultM(aluResultM),
    .storeDataM(storeDataM),

    .rdM(rdM),
    .funct3M(funct3M),

    // Memory controls
    .memReadM(memReadM),
    .memWriteM(memWriteM),

    // Writeback controls
    .resultSrcM(resultSrcM),
    .regWriteM(regWriteM)
);

//                  STAGE 4 — MEMORY

// Load Store Unit

assign busRead = validM && memReadM && !reset;
assign busWrite = validM && memWriteM && !reset;

mem_wb mem_wb_inst(
    .clk(clk),
    .reset(reset),

    // ---------------- Inputs from Memory ----------------

    .validM(validM),

    .pc4M(pc4M),
    .aluResultM(aluResultM),
    .readDataM(readDataM),

    .rdM(rdM),

    .resultSrcM(resultSrcM),
    .regWriteM(regWriteM),

    // ---------------- Outputs to Writeback ----------------

    .validW(validW),

    .pc4W(pc4W),
    .aluResultW(aluResultW),
    .readDataW(readDataW),

    .rdW(rdW),

    .resultSrcW(resultSrcW),
    .regWriteW(regWriteW)
);

//                  STAGE 5 — WRITEBACK
// ResultSrc:
// 00 : ALU Result
// 01 : Memory Read Data
// 10 : PC + 4 (JAL and JALR)

assign resultW = (resultSrcW == 2'b01) ? readDataW :
                 (resultSrcW == 2'b10) ? pc4W :
                 aluResultW;

endmodule