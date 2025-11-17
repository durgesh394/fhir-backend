export async function GET() {
  return Response.json({
    keys: [
      {
        kty: "RSA",
        use: "sig", // <---- FIXED
        alg: "RS384",
        kid: "epic-key-1",
        n: "tTw-9DsYJYz2HthXJE43-vbvBcLrPjJ78ufqvcgXHHEOAUNBLC9Hxsg4ztIe2pFpxlZadp5jdwckA9sCLuKRJoHhulwd2zCrBSeVSbq-cCx77io5wvJbMDL8k2FT87PUVmOgxKliBoHgZMBAaAOb3ezBjTWXCLKnUm8R_UoEsI-RA5V5nohWeZX85eiJKTBNaBb-DHRxjAqy2V0-E5hJo2FC-qcdu1ILY6yuHSd-CHmCddzUknmeyd0fX__n8GRWgVF4HS42PffdA-dzLkv_pYQz7BAT2a9P4bZCf6gouaSAU345dCJ8pyOAGji0tNF0qsccP86bHCl5alaOWzjA_Q",
        e: "AQAB",
      },
    ],
  });
}
