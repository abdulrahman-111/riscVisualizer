module pC (
    input  wire [31:0] TargetPC,
    input  wire  clk ,
    input  wire  reset ,
    input  wire  redirect ,
    input  wire PCWrite, 
    output reg [31:0] PC,
    output wire [31:0] PCplus_four
);


    assign PCplus_four = PC + 32'h04 ;
 
    wire   [31:0] PCNext;

    assign PCNext = (redirect ) ? TargetPC : PCplus_four ;

    always @(posedge clk or posedge reset ) begin

        if( reset )   PC <=32'h0 ;

        else if ( PCWrite ) PC <= PCNext ; 

    end

endmodule