import styled from 'styled-components'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  removerDoCarrinho,
  alterarQuantidade,
  limparCarrinho
} from '../../store/reducers/carrinho'
import { formatarPreco } from '../../utils/formatarPreco'

// ── Overlay escuro atrás da gaveta ──
const Overlay = styled.div<{ $aberto: boolean }>`
  position: fixed;
  inset: 0;
  background-color: rgba(27, 26, 23, 0.6);
  z-index: 250;
  opacity: ${({ $aberto }) => ($aberto ? 1 : 0)};
  pointer-events: ${({ $aberto }) => ($aberto ? 'auto' : 'none')};
  transition: opacity 0.25s ease;
`

// ── Gaveta lateral — a "página" do carrinho, estilo nota fiscal ──
const Gaveta = styled.aside<{ $aberto: boolean }>`
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  width: 100%;
  max-width: 400px;
  background-color: var(--parchment);
  border-left: 1.5px solid var(--ink);
  box-shadow: -6px 0 0 var(--ink);
  z-index: 251;
  display: flex;
  flex-direction: column;
  transform: translateX(${({ $aberto }) => ($aberto ? '0' : '100%')});
  transition: transform 0.3s ease;
`

const Topo = styled.div`
  padding: 22px 24px 18px;
  border-bottom: 3px solid var(--saffron);
  display: flex;
  align-items: center;
  justify-content: space-between;
`

const Titulo = styled.h2`
  font-family: var(--display);
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--ink);

  em {
    color: var(--clay);
    font-style: italic;
  }
`

const Fechar = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--ink);
  color: var(--parchment);
  border: none;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--clay);
  }
`

const ListaItens = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px 24px;
`

const Vazio = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px;
`

const VazioTexto = styled.p`
  font-family: var(--mono);
  font-size: 0.82rem;
  color: var(--stone);
  border: 1px dashed var(--stone-light);
  padding: 16px 22px;
`

const Item = styled.div`
  display: flex;
  gap: 12px;
  padding: 18px 0;
  border-bottom: 1px dashed var(--stone-light);
`

const ItemFoto = styled.img`
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 4px;
  border: 1.5px solid var(--ink);
  flex-shrink: 0;
`

const ItemInfo = styled.div`
  flex: 1;
  min-width: 0;
`

const ItemNome = styled.p`
  font-family: var(--display);
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 4px;
  line-height: 1.25;
`

const ItemPrecoUnidade = styled.span`
  font-family: var(--mono);
  font-size: 0.72rem;
  color: var(--stone);
`

const ItemRodape = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
`

const QuantidadeControle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const BotaoQtd = styled.button`
  width: 22px;
  height: 22px;
  border: 1.5px solid var(--ink);
  background-color: transparent;
  color: var(--ink);
  font-family: var(--mono);
  font-size: 0.78rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s, color 0.2s;

  &:hover {
    background-color: var(--ink);
    color: var(--parchment);
  }
`

const QuantidadeValor = styled.span`
  font-family: var(--mono);
  font-size: 0.8rem;
  font-weight: 700;
  min-width: 16px;
  text-align: center;
`

const ItemSubtotal = styled.span`
  font-family: var(--mono);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--clay);
`

const BotaoRemover = styled.button`
  background: none;
  border: none;
  color: var(--stone);
  font-size: 0.95rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: var(--clay);
  }
`

const Rodape = styled.div`
  padding: 18px 24px 24px;
  border-top: 1.5px dashed var(--stone-light);
`

const TotalLinha = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 16px;
`

const TotalLabel = styled.span`
  font-family: var(--mono);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--stone);
`

const TotalValor = styled.span`
  font-family: var(--mono);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--ink);
`

const BotaoFinalizar = styled.button`
  width: 100%;
  font-family: var(--mono);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 14px;
  background-color: var(--ink);
  color: var(--parchment);
  border: 1.5px solid var(--ink);
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--clay);
    border-color: var(--clay);
  }
`

type Props = {
  aberto: boolean
  onFechar: () => void
}

const Carrinho = ({ aberto, onFechar }: Props) => {
  const dispatch = useAppDispatch()
  const itens = useAppSelector((state) => state.carrinho.itens)

  // ── Soma do preço de todos os produtos (preço × quantidade) ──
  const total = itens.reduce(
    (acc, item) => acc + item.prato.preco * item.quantidade,
    0
  )

  const handleFinalizar = () => {
    if (itens.length === 0) return
    window.alert('Pedido realizado com sucesso! 🎉')
    dispatch(limparCarrinho())
    onFechar()
  }

  return (
    <>
      <Overlay $aberto={aberto} onClick={onFechar} />

      <Gaveta $aberto={aberto} aria-hidden={!aberto}>
        <Topo>
          <Titulo>
            seu <em>carrinho</em>
          </Titulo>
          <Fechar onClick={onFechar} aria-label="Fechar carrinho">
            ×
          </Fechar>
        </Topo>

        {itens.length === 0 ? (
          <Vazio>
            <VazioTexto>seu carrinho está vazio.</VazioTexto>
          </Vazio>
        ) : (
          <ListaItens>
            {itens.map(({ prato, quantidade }) => (
              <Item key={prato.id}>
                <ItemFoto src={prato.foto} alt={prato.nome} />
                <ItemInfo>
                  <ItemNome>{prato.nome}</ItemNome>
                  <ItemPrecoUnidade>
                    {formatarPreco(prato.preco)} / unidade
                  </ItemPrecoUnidade>

                  <ItemRodape>
                    <QuantidadeControle>
                      <BotaoQtd
                        onClick={() =>
                          quantidade > 1
                            ? dispatch(
                                alterarQuantidade({
                                  id: prato.id,
                                  quantidade: quantidade - 1
                                })
                              )
                            : dispatch(removerDoCarrinho(prato.id))
                        }
                        aria-label="Diminuir quantidade"
                      >
                        −
                      </BotaoQtd>
                      <QuantidadeValor>{quantidade}</QuantidadeValor>
                      <BotaoQtd
                        onClick={() =>
                          dispatch(
                            alterarQuantidade({
                              id: prato.id,
                              quantidade: quantidade + 1
                            })
                          )
                        }
                        aria-label="Aumentar quantidade"
                      >
                        +
                      </BotaoQtd>
                    </QuantidadeControle>

                    <ItemSubtotal>
                      {formatarPreco(prato.preco * quantidade)}
                    </ItemSubtotal>

                    <BotaoRemover
                      onClick={() => dispatch(removerDoCarrinho(prato.id))}
                      aria-label="Remover item"
                    >
                      🗑
                    </BotaoRemover>
                  </ItemRodape>
                </ItemInfo>
              </Item>
            ))}
          </ListaItens>
        )}

        <Rodape>
          <TotalLinha>
            <TotalLabel>total do pedido</TotalLabel>
            <TotalValor>{formatarPreco(total)}</TotalValor>
          </TotalLinha>
          <BotaoFinalizar onClick={handleFinalizar} disabled={itens.length === 0}>
            finalizar pedido
          </BotaoFinalizar>
        </Rodape>
      </Gaveta>
    </>
  )
}

export default Carrinho
