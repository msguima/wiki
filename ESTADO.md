---
titulo: wiki
area: conhecimento
fase: em uso
revisado_em: 2026-12-29
---

## Notas
Entre 2026-09-29 e 2026-10-05 o site recebeu, sempre depois da checagem de privacidade em content/ e public/ e, desde 2026-09-30, a partir de uma cópia de um commit do vault, para que mudanças não commitadas de outras sessões não fossem ao site: o curso de AQFT, republicado do dossiê corrigido, com os links do wiki e a primeira passagem da revisão de clareza, pedagogia e correção; a página de Bell-CHSH com o limite local corrigido; o curso de AdS/CFT com o novo título, *Holography through Quantum Information and Operator Algebras*, no lugar das trinta notas semanais antigas; o curso de simetrias generalizadas na edição completa, com as correções da revisão externa e as 106 figuras em SVG; as quatro páginas que descreviam a versão anterior do manuscrito do grupo; a ingestão do artigo de Witten sobre a função de Chern–Simons e o efeito Hall quântico; o curso *Geometric QCD: a critical course on Migdal's IAS lectures*; e a página de autoria, com o GPT Astra 6 creditado como colaborador do curso de simetrias generalizadas.

A Semana 14 do Semestre II de simetrias generalizadas, que segue em detalhe o manuscrito do grupo ainda não submetido, e as suas cinco figuras estão no EXCLUDE do `sync-wiki.sh` até o manuscrito ser público. O padrão das aulas de Geometric QCD fica no vault, e o guia do instrutor, com as avaliações, no dossiê.

Em 2026-10-14 a página do mecanismo de Julia–Toulouse, que descrevia o mecanismo errado, foi reescrita a partir da Semana 11 §7 do curso de simetrias generalizadas e da série do grupo de 2009–2013, com a pergunta, a conexão e a área do cluster; a revisão que motivou o conserto cobriu as 53 páginas de conceitos.

Em 2026-10-15 saíram do site os nomes dos pesquisadores juniores e entrou o enunciado certo do embezzlement, os dois achados que a revisão de 14/10 tinha deixado abertos. Pela decisão do pesquisador as páginas públicas dão o papel e não a pessoa ("two PhD students", "a postdoc"), sem financiador nem vigência de bolsa, e ex-alunos com tese defendida mantêm o nome; o vazamento vinha da prosa escrita à mão e dos links culled, e o pior caso era `entities/uerj.md`. Em dez páginas, a afirmação de que o embezzlement em tipo III₁ é exato e grátis deu lugar ao teorema de van Luijk, Stottmeister, Werner e Wilming — embezzlers universais com precisão arbitrária, erro ótimo igual a zero como ínfimo, e nada em álgebras semifinitas. Vinte e duas páginas sincronizadas do vault a377422; a construção local não acusou erro novo e a checagem de privacidade em content/ e public/ não acha mais nenhum dos três nomes nem detalhe de bolsa de junior.

Ainda em 2026-10-15 entrou a terceira passagem da revisão: 22 páginas de conceito de abril corrigidas, a duplicada do thermofield double absorvida pela outra, e a página `bf-theory` criada, que seis páginas citavam sem existir. Os consertos maiores são de Gribov–Zwanziger e RGZ, do programa de Bell e das álgebras. A construção local ficou sem nenhum aviso, e a checagem de privacidade segue limpa.

Em 2026-12-02 entrou, do vault 6651ee5, a ingestão do livro *Spectral Frontiers*, de Connes e Khalkhali (arXiv:2612.00194): dez páginas novas (o livro, Connes, cinco conceitos, duas perguntas e uma conexão) e dez atualizadas, entre elas as correções do produto cruzado e da definição de S(M). A construção local não acusou aviso nem erro de fórmula, e a checagem de privacidade em content/ e public/ segue limpa.

Em 2026-12-03 entrou, do vault c801ed7, a conferência do argumento de Tsirelson: o resultado já estava provado (van Luijk, Schwonnek, Stottmeister e Werner, CMP 2024), e nove páginas passaram a citá-lo. A construção local e a checagem de privacidade seguem limpas.

Em 2026-12-17 entrou, do vault bd43ad9, o curso de redes neurais refeito a partir das notas de aula em LaTeX: prefácio, nove capítulos com os números do PDF, referências, figuras, programa e glossário. As quinze notas semanais antigas saíram, e os endereços delas redirecionam para os capítulos. A construção local ficou sem erro de fórmula, e a checagem de privacidade, limpa.

Em 2026-12-22 entrou, do vault c69688d, a correção da taxa ótima do embezzlement holográfico: a cota inferior linear, conjecturada em junho, é falsa, e dez páginas foram corrigidas. A da pergunta traz a nota de correção e o agradecimento a Yian Wang, que achou o erro, e desde 2026-12-23 uma ressalva sobre S_gen (vault 1439aa8). Construção local sem aviso nem erro de fórmula; checagem de privacidade limpa.

Em 2026-12-29 o site passou a quebrar em linhas as fórmulas que não cabem na coluna, com o número ao lado ou embaixo, e a apertar as tabelas largas. Num celular de 390 pixels 1.511 fórmulas passavam da coluna, e restam 51, que rolam para o lado, nenhuma no curso de redes neurais. As figuras deste curso, e oito do de simetrias generalizadas, tinham poucos pixels de largura e voltaram a aparecer. Os capítulos do primeiro vieram do vault b5e4661, com a revisão didática das notas. O que mudou no Quartz está no README.
