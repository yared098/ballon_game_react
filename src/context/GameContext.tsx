import React, { createContext, useState, useEffect } from 'react';
import { useSocket } from '@hooks/useSocket';
import { useAuth } from '@hooks/useAuth';
import { GameState, Player, Balloon, GameStats } from '@types/game.types';
import toast from 'react-hot-toast';

export interface GameContextType {
  gameState: GameState | null;
  players: Player[];
  balloons: Balloon[];
  gameStats: GameStats | null;
  createGame: () => void;
  joinGame: (gameId: string) => void;
  leaveGame: () => void;
  popBalloon: (balloonId: string) => void;
  refreshGame: () => void;
}

export const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [gameStats, setGameStats] = useState<GameStats | null>(null);
  const { socket } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (!socket) return;

    const handlers = {
      gameStateUpdate: (data: any) => {
        setGameState(data.gameState);
        setPlayers(data.players || []);
        setBalloons(data.balloons || []);
        setGameStats(data.gameStats);
      },
      gameCreated: (data: any) => {
        setGameState(data.gameState);
        toast.success(`Game created! ID: ${data.gameId}`);
      },
      gameJoined: (data: any) => {
        setGameState(data.gameState);
        toast.success(`Joined game: ${data.gameId}`);
      },
      balloonPopped: (data: any) => {
        setBalloons(prev => prev.map(b => 
          b.id === data.balloon.id ? { ...b, isPopped: true } : b
        ));
        if (data.outcome) {
          if (data.outcome.isBomb) {
            toast.error(`💣 ${data.outcome.message}`);
          } else if (data.outcome.isGift) {
            toast.success(`💰 ${data.outcome.message}`);
          }
        }
      },
      gameEnded: (data: any) => {
        setGameState(data.gameState);
        toast.success('🏆 Game Over!');
      },
      error: (data: any) => {
        toast.error(data.message);
      },
    };

    Object.entries(handlers).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      Object.keys(handlers).forEach((event) => {
        socket.off(event);
      });
    };
  }, [socket]);

  const createGame = () => {
    if (!socket || !user) {
      toast.error('Please login first');
      return;
    }
    socket.emit('createGame', {
      userId: user.id,
      username: user.username
    });
  };

  const joinGame = (gameId: string) => {
    if (!socket || !user) {
      toast.error('Please login first');
      return;
    }
    if (!gameId) {
      toast.error('Please enter a Game ID');
      return;
    }
    socket.emit('joinGame', {
      gameId,
      userId: user.id,
      username: user.username
    });
  };

  const leaveGame = () => {
    if (!socket || !gameState?.gameId) return;
    socket.emit('leaveGame', { gameId: gameState.gameId });
    setGameState(null);
    setPlayers([]);
    setBalloons([]);
  };

  const popBalloon = (balloonId: string) => {
    if (!socket || !gameState?.gameId) return;
    if (gameState.status !== 'playing') {
      toast.error('Game is not active');
      return;
    }
    socket.emit('popBalloon', {
      gameId: gameState.gameId,
      balloonId
    });
  };

  const refreshGame = () => {
    if (!socket || !gameState?.gameId) return;
    socket.emit('getGameState', { gameId: gameState.gameId });
  };

  return (
    <GameContext.Provider value={{
      gameState,
      players,
      balloons,
      gameStats,
      createGame,
      joinGame,
      leaveGame,
      popBalloon,
      refreshGame
    }}>
      {children}
    </GameContext.Provider>
  );
};