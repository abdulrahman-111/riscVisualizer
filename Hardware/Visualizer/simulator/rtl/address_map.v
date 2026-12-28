// Shared by EX (fault detection) and MEM (device selection).
module address_map(
    input wire [31:0] addr,
    input wire [2:0] size,
    input wire wr, 
    output wire ram, uart, timer, gpio, aligned, mapped
    );

    assign ram = addr[31:17] == 15'h4000 ; // 128 KiB
    wire byte_op = size[1:0]==0;
    wire word_op = size==2;
    assign aligned = byte_op || (size[1:0]==1 && !addr[0]) ||
                     (word_op && addr[1:0]==0);
    assign uart = byte_op && (addr==32'h10000000 || (!wr && addr==32'h10000005));
    assign timer = word_op && ({addr[31:3],3'b0}==32'h02004000 ||
                               {addr[31:3],3'b0}==32'h0200bff8);
    assign gpio = word_op && (addr==32'h10010000 || (!wr && addr==32'h10010004));
    assign mapped = ram || uart || timer || gpio;
endmodule
