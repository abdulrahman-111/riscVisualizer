// Single-hart M-mode subset. All state transitions occur at the EX boundary.

module machine(
    input wire clk, reset, valid, timer_irq, timer_write,
    input wire [31:0] pc, insn, rs1 , addr , target,
    input wire taken , load ,store,
    output wire trap, ret, csr,
    output reg [31:0] old,
    output wire [31:0] handler,resume
);
    wire [6:0] op=  insn[6:0], f7=insn[31:25];
    wire [2:0] f=  insn[14:12];
    wire [11:0] index =  insn[31:20];
    wire sys=  op == 7'h73;
    assign csr=sys && f[1:0]!=0;
    assign ret=valid && insn==32'h30200073;
    wire ecall=insn==32'h00000073, ebreak=insn==32'h00100073;
    wire [31:0] src=f[2] ? {27'd0,insn[19:15]} : rs1;
    wire write_csr=csr && (f[1:0]==1 || insn[19:15]!=0);
    wire [31:0] updated=f[1:0]==1 ? src : f[1:0]==2 ? old|src : old & ~src;

    reg mie,mpie,mtie;
    reg [31:0] mtvec,mepc,mcause,mscratch,mtval;
    assign handler=mtvec;
    assign resume=mepc;
    reg known;

    always @* begin
        known=1;
        case(index)
            12'h300: old=32'h1800 | (mie ? 8 : 0) | (mpie ? 128 : 0);
            12'h304: old=mtie ? 128 : 0;
            12'h305: old=mtvec;
            12'h340: old=mscratch;
            12'h341: old=mepc;
            12'h342: old=mcause;
            12'h343: old=mtval;
            12'h344: old=timer_irq ? 128 : 0;
            12'hf14: old=0; // mhartid
            default: begin old=0; known=0; end
        endcase
    end

    reg legal;
    always @* begin
        case(op)
            7'h33: legal=f7==0 || (f7==7'h20 && (f==0 || f==5));
            7'h13: legal=f==1 ? f7==0 : f==5 ? (f7==0 || f7==7'h20) : 1;
            7'h03: legal=f<=2 || f==4 || f==5;
            7'h23: legal=f<=2;
            7'h63: legal=f!=2 && f!=3;
            7'h67: legal=f==0;
            7'h37,7'h17,7'h6f: legal=1;
            7'h0f: legal=f==0 || f==1; // FENCE or FENCE.I
            7'h73: legal=ecall || ebreak || ret || insn==32'h10500073 ||
                         (csr && known && !(write_csr && index[11:10]==3));
            default: legal=0;
        endcase
    end

    wire aligned,mapped;
    address_map check_addr(.addr(addr),.size(f),.wr(store),.aligned(aligned),
                           .mapped(mapped),.ram(),.timer(),.gpio(),.uart());
    // An older timer write in MEM can clear MTIP at this edge.
    wire interrupt = mie && mtie && timer_irq && !timer_write;
    reg fault;
    reg [31:0] cause,tval;


    always @* begin
        fault=1; cause=0; tval=0;
        if (interrupt) cause=32'h80000007;
        else if (pc[31:17]!=15'h4000) begin cause=1; tval=pc; end
        else if (!legal) begin cause=2; tval=insn; end
        else if (ebreak) begin cause=3; tval=pc; end
        else if (ecall) cause=11;
        else if (taken && target[1:0]!=0) tval=target;
        else if ((load || store) && !aligned) begin cause=store ? 6 : 4; tval=addr; end
        else if ((load || store) && !mapped) begin cause=store ? 7 : 5; tval=addr; end
        else fault=0;
    end

    assign trap =  valid && fault;

    always @(posedge clk or posedge reset) begin
        if (reset) begin
            mie <=0 ; mpie <=0 ; mtie <= 0; mtvec <= 0; mepc <= 0;
            mcause<=0; mscratch<=0; mtval<=0;
        end else if (trap) begin
            mepc<=pc; mcause<=cause; mtval<=tval; mpie<=mie; mie<=0;
        end else if (ret) begin
            mie<=mpie; mpie<=1;
        end else if (valid && write_csr) begin
            case(index)
                12'h300: begin mie<=updated[3]; mpie<=updated[7]; end
                12'h304: mtie<=updated[7];
                12'h305: mtvec<={updated[31:2],2'b0};
                12'h340: mscratch<=updated;
                12'h341: mepc<={updated[31:2],2'b0};
                12'h342: mcause<=updated;
                12'h343: mtval<=updated;
                default: ; // mip.MTIP is driven by the hardware timer
            endcase
        end
    end
endmodule
