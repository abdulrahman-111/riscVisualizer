module imem(
    input  wire [31:0] pc ,
    output wire [31:0] instruction
);

  // 64 words of 32-bit instruction memory
  reg [31:0] ROM [0:63];


// memory initialization
// preload from hex file

    initial begin

    $readmemh("test.hex", ROM);

    end

  // word-aligned fetch
  assign instruction = ROM[ pc[31:2] ];

endmodule